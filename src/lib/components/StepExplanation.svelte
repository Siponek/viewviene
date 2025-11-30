<script module>
	/**
	 * Color options for step badges
	 * @typedef {'blue' | 'green' | 'yellow' | 'purple' | 'red' | 'pink' | 'cyan' | 'orange'} StepColorType
	 */

	/**
	 * Step colors enum for consistent usage
	 * @type {{ [K in Uppercase<StepColorType>]: StepColorType }}
	 */
	export const StepColor = {
		BLUE: 'blue',
		GREEN: 'green',
		YELLOW: 'yellow',
		PURPLE: 'purple',
		RED: 'red',
		PINK: 'pink',
		CYAN: 'cyan',
		ORANGE: 'orange'
	};
</script>

<script>
	/**
	 * StepExplanation component for displaying learning steps
	 *
	 * @component
	 * @example
	 * <StepExplanation
	 *   step={1}
	 *   title="Initialize WebGPU"
	 *   color={StepColor.BLUE}
	 *   code="initWebGPU() → device"
	 *   why="We need a device to create GPU resources"
	 * >
	 *   <p>This step initializes the WebGPU device...</p>
	 * </StepExplanation>
	 */

	/** @type {{ step: number, title: string, color?: StepColorType, code?: string, why?: string, children?: any }} */
	let { step, title, color = StepColor.BLUE, code, why, children } = $props();

	// Color configuration for badges and borders
	const colorClasses = {
		blue: {
			border: 'border-blue-500',
			bg: 'bg-blue-500'
		},
		green: {
			border: 'border-green-500',
			bg: 'bg-green-500'
		},
		yellow: {
			border: 'border-yellow-500',
			bg: 'bg-yellow-500'
		},
		purple: {
			border: 'border-purple-500',
			bg: 'bg-purple-500'
		},
		red: {
			border: 'border-red-500',
			bg: 'bg-red-500'
		},
		pink: {
			border: 'border-pink-500',
			bg: 'bg-pink-500'
		},
		cyan: {
			border: 'border-cyan-500',
			bg: 'bg-cyan-500'
		},
		orange: {
			border: 'border-orange-500',
			bg: 'bg-orange-500'
		}
	};

	const colors = $derived(colorClasses[color] || colorClasses.blue);
</script>

<div class="rounded-lg border-l-4 {colors.border} bg-gray-800 p-6">
	<!-- Header with step number and title -->
	<div class="mb-2 flex items-center gap-3">
		<span class="flex h-8 w-8 items-center justify-center rounded-full {colors.bg} text-sm font-bold">
			{step}
		</span>
		<h3 class="text-xl font-semibold text-white">{title}</h3>
	</div>

	<!-- Description content (slot) -->
	<div class="mb-3 text-gray-300">
		{@render children?.()}
	</div>

	<!-- Code example (optional) -->
	{#if code}
		<div class="rounded bg-gray-900 p-3 font-mono text-sm text-gray-400">
			<code>{code}</code>
		</div>
	{/if}

	<!-- "Why" explanation (optional) -->
	{#if why}
		<p class="mt-2 text-xs text-gray-500">
			<strong>Why:</strong> {why}
		</p>
	{/if}
</div>
