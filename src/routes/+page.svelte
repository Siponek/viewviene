<script>
	import PhaseCard, { Status } from '$lib/components/PhaseCard.svelte';
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-gray-900">
	<div class="w-full max-w-4xl px-8">
		<h1 class="mb-8 text-center text-5xl font-bold text-white">WebGPU Learning Journey</h1>
		<p class="mb-12 text-center text-xl text-gray-400">
			Master WebGPU through structured phases
		</p>

		<div class="grid gap-6 md:grid-cols-2">
			<!-- Phase 1: Complete ✓ -->
			<PhaseCard phaseNumber={1} title="Triangle Renderer" status={Status.COMPLETE} href="/phase1">
				<ul class="space-y-1">
					<li>• WebGPU initialization</li>
					<li>• Vertex buffers & data structures</li>
					<li>• Basic WGSL shaders</li>
					<li>• Render pipeline setup</li>
					<li>• Render loop</li>
				</ul>
			</PhaseCard>

			<!-- Phase 2: Complete ✓ -->
			<PhaseCard phaseNumber={2} title="2D Animation" status={Status.COMPLETE} href="/phase2">
				<ul class="space-y-1">
					<li>• Uniform buffers</li>
					<li>• Time-based animation</li>
					<li>• Bind groups</li>
					<li>• Sine/cosine functions</li>
				</ul>
			</PhaseCard>

			<!-- Phase 3: Complete ✓ -->
			<PhaseCard phaseNumber={3} title="3D Cube + Depth" status={Status.COMPLETE} href="/phase3">
				<ul class="space-y-1">
					<li>• 3D coordinates</li>
					<li>• Index buffers</li>
					<li>• Depth testing</li>
					<li>• Model-View-Projection matrices</li>
				</ul>
			</PhaseCard>

			<!-- Phase 4: Coming Soon -->
			<PhaseCard phaseNumber={4} title="Camera Controls" status={Status.COMING_SOON}>
				<ul class="space-y-1">
					<li>• Interactive camera</li>
					<li>• Svelte UI controls</li>
					<li>• FOV & distance adjustments</li>
					<li>• Orbit controls</li>
				</ul>
			</PhaseCard>

			<!-- Phase 5: Coming Soon -->
			<PhaseCard phaseNumber={5} title="Multi-Pass Rendering" status={Status.COMING_SOON}>
				<ul class="space-y-1">
					<li>• Shadow mapping</li>
					<li>• Multiple render passes</li>
					<li>• Post-processing effects</li>
					<li>• Render-to-texture</li>
				</ul>
			</PhaseCard>

			<!-- Playground: Experimental -->
			<PhaseCard phaseNumber="∞" title="Free Exploration" status={Status.EXPERIMENTAL}>
				<p>Combine techniques and experiment with your own ideas!</p>
			</PhaseCard>
		</div>
	</div>
</div>
