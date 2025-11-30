<script>
	import { onMount } from 'svelte';
	import {
		initWebGPU,
		configureCanvas,
		VertexBufferBuilder,
		Vertex,
		VertexLayout,
		Shaders,
		createShaderModule,
		beginRenderPass,
		ClearColors,
		UniformBuffer
	} from '$lib/webgpu';
	import StepsContainer from '$lib/components/StepsContainer.svelte';
	import StepExplanation, { StepColor } from '$lib/components/StepExplanation.svelte';
	import KeyConcepts from '$lib/components/KeyConcepts.svelte';
	import ConceptSection from '$lib/components/ConceptSection.svelte';

	let canvas = $state();

	onMount(() => {
		(async () => {
			try {
				// Initialize WebGPU
				const { device } = await initWebGPU();

				// Configure canvas
				const { context, format } = configureCanvas(canvas, device);

				// Create vertex data (same triangle as Phase 1)
				const vertexData = new VertexBufferBuilder()
					.addVertex(Vertex.create([0.0, 0.5], [1.0, 0.0, 0.0]))
					.addVertex(Vertex.create([-0.5, -0.5], [0.0, 1.0, 0.0]))
					.addVertex(Vertex.create([0.5, -0.5], [0.0, 0.0, 1.0]))
					.build();

				// Create vertex buffer
				const vertexBuffer = device.createBuffer({
					size: vertexData.byteLength,
					usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
					mappedAtCreation: true
				});
				new Float32Array(vertexBuffer.getMappedRange()).set(vertexData);
				vertexBuffer.unmap();

				// ============================================================================
				// NEW FOR PHASE 2: Create uniform buffer for time
				// ============================================================================
				// Create a uniform buffer with a single float (4 bytes)
				// This will hold the current time in seconds
				const timeUniform = new UniformBuffer(
					device,
					new Float32Array([0.0]),  // Initial time = 0
					'Time Uniform'
				);

				// Create shader module with animated shader
				const shaderModule = createShaderModule(
					device,
					Shaders.animated,
					'Animated Shader'
				);

				// ============================================================================
				// NEW FOR PHASE 2: Create bind group layout and bind group
				// ============================================================================
				// Bind groups connect uniforms from JavaScript to shader @binding points
				const bindGroupLayout = device.createBindGroupLayout({
					label: 'Uniform Bind Group Layout',
					entries: [
						timeUniform.getLayoutEntry(0)  // @binding(0) in shader
					]
				});

				const bindGroup = device.createBindGroup({
					label: 'Uniform Bind Group',
					layout: bindGroupLayout,
					entries: [
						timeUniform.getBindGroupEntry(0)
					]
				});

				// Create pipeline with explicit layout (needed for bind groups)
				const pipelineLayout = device.createPipelineLayout({
					label: 'Pipeline Layout',
					bindGroupLayouts: [bindGroupLayout]  // @group(0) in shader
				});

				const pipeline = device.createRenderPipeline({
					label: 'Animated Pipeline',
					layout: pipelineLayout,  // Use explicit layout instead of 'auto'

					vertex: {
						module: shaderModule,
						entryPoint: 'vs_main',
						buffers: [VertexLayout.getLayout()]
					},

					fragment: {
						module: shaderModule,
						entryPoint: 'fs_main',
						targets: [{ format }]
					},

					primitive: {
						topology: 'triangle-list'
					}
				});

				// Store start time for animation
				const startTime = performance.now();

				// ============================================================================
				// RENDER LOOP with time update
				// ============================================================================
				function frame() {
					// Calculate elapsed time in seconds
					const currentTime = (performance.now() - startTime) / 1000;

					// Update the uniform buffer with current time
					timeUniform.update(new Float32Array([currentTime]));

					// Render
					const encoder = device.createCommandEncoder();
					const pass = beginRenderPass(
						encoder,
						context.getCurrentTexture().createView(),
						{ clearColor: ClearColors.darkGray }
					);

					pass.setPipeline(pipeline);
					pass.setBindGroup(0, bindGroup);  // NEW: Bind the uniform buffer
					pass.setVertexBuffer(0, vertexBuffer);
					pass.draw(3);
					pass.end();

					device.queue.submit([encoder.finish()]);
					requestAnimationFrame(frame);
				}

				frame();
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				alert(`WebGPU Error: ${message}`);
				console.error(error);
			}
		})();

		return () => {};
	});
</script>

<div class="flex min-h-screen flex-col items-center">
	<div class="my-auto w-full max-w-6xl px-8 text-center">
		<h1 class="mb-4 text-4xl font-bold text-white">Phase 2: 2D Animation</h1>
		<p class="mb-8 text-gray-400">Using uniform buffers to animate with time</p>

		<canvas
			bind:this={canvas}
			class="m-auto border-2 border-gray-700 bg-black shadow-2xl"
			style="width: 800px; height: 600px;"
		></canvas>

		<!-- Explanation Section -->
		<StepsContainer
			title="Building on Phase 1 - Adding Animation"
			subtitle="Phase 2 introduces uniform buffers to pass time data from JavaScript to shaders, enabling smooth animations."
		>
			<StepExplanation
				step={1}
				title="Create Uniform Buffer for Time"
				color={StepColor.BLUE}
				code="new UniformBuffer(device, new Float32Array([0.0]))"
				why="Shaders can't access JavaScript variables directly. Uniform buffers are GPU memory that shaders can read."
			>
				<p>
					Create a GPU buffer containing a single float (time in seconds). This will be updated
					every frame to drive the animation.
				</p>
			</StepExplanation>

			<StepExplanation
				step={2}
				title="Use Animated Shader"
				color={StepColor.GREEN}
				code="createShaderModule(device, Shaders.animated)"
				why="The animated shader reads the time uniform and uses sin/cos math to move vertices and pulse colors."
			>
				<p>
					Switch from the basic shader to the animated shader. This shader expects a uniform
					binding and uses mathematical functions to create smooth motion.
				</p>
			</StepExplanation>

			<StepExplanation
				step={3}
				title="Create Bind Group Layout"
				color={StepColor.YELLOW}
				code="device.createBindGroupLayout(&#123; entries: [timeUniform.getLayoutEntry(0)] &#125;)"
				why="The pipeline needs to know what uniforms exist and where they bind (@group(0) @binding(0) in shader)."
			>
				<p>
					Define the structure of uniform bindings. This tells WebGPU "this pipeline expects a
					uniform buffer at binding 0."
				</p>
			</StepExplanation>

			<StepExplanation
				step={4}
				title="Create Bind Group"
				color={StepColor.PURPLE}
				code="device.createBindGroup(&#123; layout, entries: [timeUniform.getBindGroupEntry(0)] &#125;)"
				why="Bind groups connect actual GPU resources (your time buffer) to the layout's abstract bindings."
			>
				<p>
					Create the actual binding that links your uniform buffer to binding slot 0. This is what
					gets passed to the shader during rendering.
				</p>
			</StepExplanation>

			<StepExplanation
				step={5}
				title="Create Pipeline with Layout"
				color={StepColor.RED}
				code="device.createRenderPipeline(&#123; layout: pipelineLayout, ... &#125;)"
				why="When using bind groups, you must provide an explicit pipeline layout instead of 'auto'."
			>
				<p>
					Build the pipeline with a custom layout that includes the bind group layout. This
					connects shaders to uniforms.
				</p>
			</StepExplanation>

			<StepExplanation
				step={6}
				title="Update Uniform Every Frame"
				color={StepColor.PINK}
				code="timeUniform.update(new Float32Array([currentTime]))"
				why="Animation requires changing values over time. Each frame, we calculate elapsed time and write it to the GPU."
			>
				<p>
					Calculate current time using <code>performance.now()</code> and update the uniform
					buffer before rendering. The shader reads this new value.
				</p>
			</StepExplanation>

			<StepExplanation
				step={7}
				title="Bind Group in Render Pass"
				color={StepColor.CYAN}
				code="pass.setBindGroup(0, bindGroup)"
				why="Each render pass must explicitly bind the uniform data to @group(0) in the shader."
			>
				<p>
					In the render loop, after setting the pipeline, bind the uniform group. This makes the
					time value accessible to the shader during the draw call.
				</p>
			</StepExplanation>
		</StepsContainer>

		<!-- Key Concepts -->
		<KeyConcepts>
			<ConceptSection title="Uniform Buffers" color="blue">
				<li>• <strong>Purpose</strong> - Pass data from CPU to GPU shaders</li>
				<li>• <strong>Read-only</strong> - Shaders can read but not modify uniforms</li>
				<li>• <strong>Updated per frame</strong> - JavaScript updates values before rendering</li>
				<li>• <strong>Efficient</strong> - Single buffer shared by all shader invocations</li>
			</ConceptSection>

			<ConceptSection title="Bind Groups" color="green">
				<li>• <strong>Layout</strong> - Abstract description of bindings (what slots exist)</li>
				<li>• <strong>Bind Group</strong> - Concrete resources bound to those slots</li>
				<li>• <strong>@group(N) @binding(M)</strong> - WGSL syntax to reference bindings</li>
				<li>• <strong>Reusable</strong> - Create once, bind every frame</li>
			</ConceptSection>

			<ConceptSection title="Animation Pattern" color="purple">
				<li>• <strong>performance.now()</strong> - High-precision timestamp in milliseconds</li>
				<li>• <strong>Divide by 1000</strong> - Convert to seconds for shader math</li>
				<li>• <strong>sin/cos waves</strong> - Create smooth cyclical motion</li>
				<li>• <strong>Update → Render</strong> - Always update uniforms before draw</li>
			</ConceptSection>
		</KeyConcepts>

		<!-- Navigation -->
		<div class="mt-8 flex w-full justify-between">
			<a href="/phase1" class="text-blue-400 hover:text-blue-300">← Phase 1: Triangle</a>
			<a href="/phase3" class="text-blue-400 hover:text-blue-300">Phase 3: 3D Graphics →</a>
		</div>
	</div>
</div>
