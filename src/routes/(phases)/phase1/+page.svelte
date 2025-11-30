<script>
	import { onMount } from 'svelte';
	import {
		initWebGPU,
		configureCanvas,
		Buffers,
		VertexBufferBuilder,
		Vertex,
		VertexLayout,
		Shaders,
		createShaderModule,
		createBasicPipeline,
		beginRenderPass,
		ClearColors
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

				// Create vertex data
				const vertexData = new VertexBufferBuilder()
					.addVertex(Vertex.create([0.0, 0.5], [1.0, 0.0, 0.0]))
					.addVertex(Vertex.create([-0.5, -0.5], [0.0, 1.0, 0.0]))
					.addVertex(Vertex.create([0.5, -0.5], [0.0, 0.0, 1.0]))
					.build();

				// Create vertex buffer - simplified with Buffers helper
				const vertexBuffer = Buffers.createVertex(device, vertexData, 'Triangle Vertices');

				// Create shader module
				const shaderModule = createShaderModule(device, Shaders.basic, 'Basic Shader');

				// Create pipeline
				const pipeline = createBasicPipeline(device, {
					shaderModule,
					format,
					vertexBuffers: [VertexLayout.getLayout()],
					label: 'Phase 1 Pipeline'
				});

				// Render loop
				function frame() {
					const encoder = device.createCommandEncoder();
					const pass = beginRenderPass(encoder, context.getCurrentTexture().createView(), {
						clearColor: ClearColors.darkGray
					});

					pass.setPipeline(pipeline);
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
		<h1 class="mb-4 text-4xl font-bold text-white">Phase 1: Triangle Renderer</h1>
		<p class="mb-8 text-gray-400">Using the organized WebGPU library</p>

		<canvas
			bind:this={canvas}
			class="m-auto border-2 border-gray-700 bg-black shadow-2xl"
			style="width: 800px; height: 600px;"
		></canvas>

		<!-- Explanation Section -->
		<StepsContainer
			title="Understanding the 7 Steps"
			subtitle="This phase follows the exact pipeline from the learning plan. Each step builds on the previous one."
		>
			<StepExplanation
				step={1}
				title="Acquire DOM + Check WebGPU Support"
				color={StepColor.BLUE}
				code="onMount() → initWebGPU() → navigator.gpu.requestAdapter()"
				why="WebGPU APIs only exist after DOM is ready and in supported browsers."
			>
				<p>Wait for the component to mount, then verify WebGPU is available in the browser.</p>
			</StepExplanation>

			<StepExplanation
				step={2}
				title="Acquire Adapter & Device"
				color={StepColor.GREEN}
				code="const &#123; device &#125; = await initWebGPU()"
				why="The device is our central object for creating buffers, pipelines, and submitting work."
			>
				<p>Request a GPU adapter (physical GPU abstraction) and device (logical connection to GPU).</p>
			</StepExplanation>

			<StepExplanation
				step={3}
				title="Configure Canvas Context"
				color={StepColor.YELLOW}
				code="configureCanvas(canvas, device) → context + format"
				why="The GPU needs to know pixel format and dimensions to render correctly."
			>
				<p>Connect the HTML canvas to WebGPU, set pixel format, and handle hi-DPI displays.</p>
			</StepExplanation>

			<StepExplanation
				step={4}
				title="Create Vertex Data & GPU Buffer"
				color={StepColor.PURPLE}
				code="VertexBufferBuilder → Float32Array → GPUBuffer"
				why="The GPU needs vertex data in its own memory. Each vertex has 5 floats: [x, y, r, g, b]."
			>
				<p>Build vertex data (positions + colors) and upload it to GPU memory.</p>
			</StepExplanation>

			<StepExplanation
				step={5}
				title="Define Shaders (WGSL)"
				color={StepColor.RED}
				code="Shaders.basic → createShaderModule(device, wgsl)"
				why="Shaders are the programmable part of the pipeline. Vertex shader transforms positions, fragment shader determines pixel colors."
			>
				<p>Create shader programs that run on the GPU: vertex shader (positions) and fragment shader (colors).</p>
			</StepExplanation>

			<StepExplanation
				step={6}
				title="Create Render Pipeline"
				color={StepColor.PINK}
				code="createBasicPipeline(device, &#123; shaderModule, format, vertexBuffers &#125;)"
				why="The pipeline binds everything together. It's reused every frame (not rebuilt)."
			>
				<p>Define the complete rendering configuration: shaders + vertex layout + output format.</p>
			</StepExplanation>

			<StepExplanation
				step={7}
				title="Render Loop (Per-Frame)"
				color={StepColor.CYAN}
				code="frame() → beginRenderPass → draw(3) → submit → requestAnimationFrame"
				why="WebGPU is explicit. Each frame you must record and submit commands. This is where animation happens."
			>
				<p>Every frame: get drawable texture, record commands, submit to GPU, schedule next frame.</p>
			</StepExplanation>
		</StepsContainer>

		<!-- Key Concepts -->
		<KeyConcepts>
			<ConceptSection title="WebGPU Objects" color="blue">
				<li>• <strong>Adapter</strong> - Physical GPU abstraction</li>
				<li>• <strong>Device</strong> - Logical GPU connection</li>
				<li>• <strong>Buffer</strong> - GPU memory block</li>
				<li>• <strong>Pipeline</strong> - Rendering configuration</li>
			</ConceptSection>

			<ConceptSection title="Render Loop Flow" color="green">
				<li>• Get current texture from canvas</li>
				<li>• Create command encoder</li>
				<li>• Begin render pass (clear screen)</li>
				<li>• Set pipeline & buffers</li>
				<li>• Draw vertices</li>
				<li>• End pass & submit commands</li>
			</ConceptSection>
		</KeyConcepts>

		<!-- Navigation -->
		<div class="mt-8 flex w-full justify-between">
			<a href="/" class="text-blue-400 hover:text-blue-300">← Back to home</a>
			<a href="/phase2" class="text-blue-400 hover:text-blue-300">Phase 2: Animation →</a>
		</div>
	</div>
</div>
