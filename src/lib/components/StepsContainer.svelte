<script>
	/**
	 * StepsContainer component for wrapping a series of step explanations
	 *
	 * @component
	 * @example
	 * <StepsContainer title="Understanding WebGPU" subtitle="7 steps to render a triangle">
	 *   <StepExplanation ... />
	 *   <StepExplanation ... />
	 * </StepsContainer>
	 */

	/** @type {{ title: string, subtitle?: string, children?: any }} */
	let { title, subtitle, children } = $props();
</script>

<div class="mt-12 w-full text-left">
	<!-- Header -->
	<h2 class="mb-6 text-3xl font-bold text-white">{title}</h2>
	{#if subtitle}
		<p class="mb-8 text-gray-400">{subtitle}</p>
	{/if}

	<!-- Steps -->
	<div class="space-y-6">
		{@render children?.()}
	</div>
</div>
