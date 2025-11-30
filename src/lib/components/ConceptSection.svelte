<script>
	/**
	 * ConceptSection component for a single concept within KeyConcepts
	 *
	 * @component
	 * @example
	 * <ConceptSection title="WebGPU Objects" color="blue">
	 *   <li>Device - GPU connection</li>
	 *   <li>Buffer - GPU memory</li>
	 * </ConceptSection>
	 */

	/** @type {{ title: string, color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red' | 'pink' | 'cyan', children?: any }} */
	let { title, color = 'blue', children } = $props();

	const colorClasses = {
		blue: 'text-blue-400',
		green: 'text-green-400',
		yellow: 'text-yellow-400',
		purple: 'text-purple-400',
		red: 'text-red-400',
		pink: 'text-pink-400',
		cyan: 'text-cyan-400'
	};

	const titleColor = $derived(colorClasses[color]);
</script>

<div>
	<h4 class="mb-2 font-semibold {titleColor}">{title}</h4>
	<ul class="space-y-1 text-sm text-gray-300">
		{@render children?.()}
	</ul>
</div>
