<script>
	import { onMount } from 'svelte';
	import { initWebGPU } from '$lib/webgpu/core/device.js';
	import { configureCanvas } from '$lib/webgpu/core/canvas.js';
	import { Shapes3D, VertexLayout3D } from '$lib/webgpu/geometry/vertex3d.js';
	import { Shaders, createShaderModule } from '$lib/webgpu/shaders/index.js';
	import { UniformBuffer } from '$lib/webgpu/uniforms/buffer.js';
	import * as mat4 from '$lib/webgpu/math/matrix.js';

	let canvas = $state(/** @type {HTMLCanvasElement|null} */ (null));

	onMount(() => {
		(async () => {
			if (!canvas) return;

			// =====================================================================
			// Step 1: Initialize WebGPU
			// =====================================================================
			const { device } = await initWebGPU();
			const { context, format } = configureCanvas(canvas, device);

			// =====================================================================
			// Step 2: Create 3D cube geometry with indices
			// =====================================================================
			// LEARNING NOTE: Index buffers allow us to reuse vertices.
			// A cube has 8 corners, but we need 24 vertices (4 per face)
			// to have different colors per face. Indices tell WebGPU which
			// vertices form each triangle.

			const cubeData = Shapes3D.cube(1.0);

			// Create vertex buffer
			const vertexBuffer = device.createBuffer({
				label: 'Cube Vertices',
				size: cubeData.vertices.byteLength,
				usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
			});
			device.queue.writeBuffer(vertexBuffer, 0, cubeData.vertices);

			// Create index buffer (new!)
			const indexBuffer = device.createBuffer({
				label: 'Cube Indices',
				size: cubeData.indices.byteLength,
				usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST
			});
			device.queue.writeBuffer(indexBuffer, 0, cubeData.indices);

			// =====================================================================
			// Step 3: Create depth texture for depth testing
			// =====================================================================
			// LEARNING NOTE: Without depth testing, triangles are drawn in order,
			// causing far faces to appear in front of near ones. The depth buffer
			// stores the Z value of each pixel and only draws closer pixels.

			const depthTexture = device.createTexture({
				label: 'Depth Texture',
				size: [canvas.width, canvas.height],
				format: 'depth24plus',
				usage: GPUTextureUsage.RENDER_ATTACHMENT
			});

			// =====================================================================
			// Step 4: Create uniform buffer for MVP matrix
			// =====================================================================
			// We'll update this every frame to rotate the cube
			const mvpUniform = new UniformBuffer(device, new Float32Array(16), 'MVP Matrix');

			// =====================================================================
			// Step 5: Create shader and pipeline with depth testing
			// =====================================================================
			const shaderModule = createShaderModule(device, Shaders.basic3d, '3D Shader');

			const bindGroupLayout = device.createBindGroupLayout({
				label: 'MVP Bind Group Layout',
				entries: [mvpUniform.getLayoutEntry(0, GPUShaderStage.VERTEX)]
			});

			const pipelineLayout = device.createPipelineLayout({
				label: '3D Pipeline Layout',
				bindGroupLayouts: [bindGroupLayout]
			});

			const pipeline = device.createRenderPipeline({
				label: '3D Pipeline',
				layout: pipelineLayout,
				vertex: {
					module: shaderModule,
					entryPoint: 'vs_main',
					buffers: [VertexLayout3D.getLayout()]
				},
				fragment: {
					module: shaderModule,
					entryPoint: 'fs_main',
					targets: [{ format }]
				},
				primitive: {
					topology: 'triangle-list',
					cullMode: 'back', // Don't draw back-facing triangles (optimization)
					frontFace: 'ccw' // Counter-clockwise winding = front face
				},
				depthStencil: {
					depthWriteEnabled: true,
					depthCompare: 'less',
					format: 'depth24plus'
				}
			});

			const bindGroup = device.createBindGroup({
				label: 'MVP Bind Group',
				layout: bindGroupLayout,
				entries: [mvpUniform.getBindGroupEntry(0)]
			});

			// =====================================================================
			// Step 6: Render loop with rotation
			// =====================================================================
			const startTime = performance.now();

			function frame() {
				const time = (performance.now() - startTime) / 1000;

				// Build MVP matrix
				// 1. Model matrix: Rotate the cube
				const modelMatrix = mat4.multiply(
					mat4.rotateY(time * 0.5), // Rotate around Y axis
					mat4.rotateX(time * 0.3) // Rotate around X axis
				);

				// 2. View matrix: Camera looking at the cube
				const viewMatrix = mat4.lookAt(
					[0, 1.5, 4], // Camera position (slightly above and back)
					[0, 0, 0], // Look at origin
					[0, 1, 0] // Up direction
				);

				// 3. Projection matrix: Perspective
				const aspect = canvas.width / canvas.height;
				const projectionMatrix = mat4.perspective(
					mat4.degToRad(60), // 60° field of view
					aspect,
					0.1, // Near plane
					100.0 // Far plane
				);

				// Combine into single MVP matrix: projection * view * model
				const mvpMatrix = mat4.multiply(projectionMatrix, mat4.multiply(viewMatrix, modelMatrix));

				// Update uniform buffer
				mvpUniform.update(mvpMatrix);

				// Begin render pass with depth testing
				const encoder = device.createCommandEncoder({ label: 'Render Encoder' });
				const pass = encoder.beginRenderPass({
					label: 'Render Pass',
					colorAttachments: [
						{
							view: context.getCurrentTexture().createView(),
							clearValue: { r: 0.1, g: 0.1, b: 0.15, a: 1.0 },
							loadOp: 'clear',
							storeOp: 'store'
						}
					],
					depthStencilAttachment: {
						view: depthTexture.createView(),
						depthClearValue: 1.0,
						depthLoadOp: 'clear',
						depthStoreOp: 'store'
					}
				});

				pass.setPipeline(pipeline);
				pass.setBindGroup(0, bindGroup);
				pass.setVertexBuffer(0, vertexBuffer);
				pass.setIndexBuffer(indexBuffer, 'uint16');

				// Draw using indices (36 indices = 12 triangles = 6 faces)
				pass.drawIndexed(cubeData.indexCount);

				pass.end();
				device.queue.submit([encoder.finish()]);

				requestAnimationFrame(frame);
			}

			frame();
		})();
	});
</script>

<div class="flex flex-col gap-6">
	<!-- Explanation -->
	<div class="rounded-lg border border-gray-700 bg-gray-800 p-6">
		<h2 class="mb-4 text-2xl font-bold text-white">Phase 3: 3D Cube with Depth Testing</h2>
		<div class="space-y-2 text-gray-300">
			<p>
				<strong class="text-blue-400">New Concepts:</strong>
			</p>
			<ul class="ml-6 list-disc space-y-1">
				<li>
					<strong>3D Coordinates:</strong> Vertices now have X, Y, and Z positions
				</li>
				<li>
					<strong>Index Buffers:</strong> Reuse vertices by referencing them with indices
				</li>
				<li>
					<strong>Depth Testing:</strong> Z-buffer ensures correct occlusion (front objects hide
					back objects)
				</li>
				<li>
					<strong>MVP Matrices:</strong> Model-View-Projection transforms 3D space to screen space
				</li>
				<li>
					<strong>Backface Culling:</strong> Skip drawing triangles facing away from camera
				</li>
			</ul>
		</div>
	</div>

	<!-- Canvas -->
	<div class="flex items-center justify-center">
		<canvas
			bind:this={canvas}
			width="800"
			height="600"
			class="rounded-lg border-2 border-gray-700 bg-gray-950"
		></canvas>
	</div>

	<!-- Technical Details -->
	<div class="rounded-lg border border-gray-700 bg-gray-800 p-6">
		<h3 class="mb-3 text-xl font-semibold text-white">How It Works</h3>
		<div class="space-y-4 text-gray-300">
			<div>
				<h4 class="font-semibold text-blue-400">1. Index Buffers</h4>
				<p class="text-sm">
					Instead of duplicating vertices, we define them once and use indices to reference them.
					This cube has 24 vertices (4 per face for different colors) and 36 indices (2 triangles ×
					6 faces).
				</p>
			</div>

			<div>
				<h4 class="font-semibold text-blue-400">2. Depth Testing</h4>
				<p class="text-sm">
					A depth texture stores the Z value of each pixel. When drawing, WebGPU only renders
					pixels closer to the camera (depthCompare: 'less'). This prevents back faces from
					appearing in front.
				</p>
			</div>

			<div>
				<h4 class="font-semibold text-blue-400">3. MVP Transformation</h4>
				<p class="text-sm">
					Three matrices combined: <strong>Model</strong> (rotate the cube), <strong>View</strong>
					(camera position), and <strong>Projection</strong> (perspective). Multiplied as: projection
					× view × model.
				</p>
			</div>

			<div>
				<h4 class="font-semibold text-blue-400">4. Backface Culling</h4>
				<p class="text-sm">
					With cullMode: 'back', triangles facing away from the camera aren't drawn. This is an
					optimization—we never see back faces of solid objects anyway.
				</p>
			</div>
		</div>
	</div>

	<!-- Code Reference -->
	<div class="rounded-lg border border-gray-700 bg-gray-800 p-6">
		<h3 class="mb-3 text-xl font-semibold text-white">Key Code</h3>
		<div class="space-y-3 text-sm">
			<div>
				<p class="mb-1 text-gray-400">Create index buffer:</p>
				<pre class="rounded bg-gray-900 p-3 text-xs text-green-400"><code
						>const indexBuffer = device.createBuffer({'{'}{'\n'}  usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST{'\n'}{'}'});</code
					></pre>
			</div>

			<div>
				<p class="mb-1 text-gray-400">Draw with indices:</p>
				<pre class="rounded bg-gray-900 p-3 text-xs text-green-400"><code
						>pass.setIndexBuffer(indexBuffer, 'uint16');{'\n'}pass.drawIndexed(36); // 36 indices</code
					></pre>
			</div>

			<div>
				<p class="mb-1 text-gray-400">Enable depth testing:</p>
				<pre class="rounded bg-gray-900 p-3 text-xs text-green-400"><code
						>depthStencil: {'{'}{'\n'}  depthWriteEnabled: true,{'\n'}  depthCompare: 'less',{'\n'}  format: 'depth24plus'{'\n'}{'}'}</code
					></pre>
			</div>

			<div>
				<p class="mb-1 text-gray-400">Build MVP matrix:</p>
				<pre class="rounded bg-gray-900 p-3 text-xs text-green-400"><code
						>const mvp = mat4.multiply({'\n'}  projection,{'\n'}  mat4.multiply(view, model){'\n'});</code
					></pre>
			</div>
		</div>
	</div>
</div>
