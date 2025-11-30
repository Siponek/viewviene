<script module>
	/**
	 * @typedef {'complete' | 'in-progress' | 'coming-soon' | 'experimental'} PhaseStatus
	 */

	/**
	 * Phase status enum - provides namespaced access to status values
	 * Usage: Status.COMPLETE, Status.IN_PROGRESS, etc.
	 */
	export const Status = {
		/** @type {PhaseStatus} */
		COMPLETE: 'complete',
		/** @type {PhaseStatus} */
		IN_PROGRESS: 'in-progress',
		/** @type {PhaseStatus} */
		COMING_SOON: 'coming-soon',
		/** @type {PhaseStatus} */
		EXPERIMENTAL: 'experimental'
	};

	/**
	 * Status badge configuration with labels and Tailwind classes
	 */
	export const STATUS_CONFIG = /** @type {const} */ ({
		complete: {
			label: 'Complete',
			classes: 'bg-green-500'
		},
		'in-progress': {
			label: 'In Progress',
			classes: 'bg-yellow-500'
		},
		'coming-soon': {
			label: 'Coming Soon',
			classes: 'bg-gray-600'
		},
		experimental: {
			label: 'Experiments',
			classes: 'bg-purple-500'
		}
	});
</script>

<script>
	/**
	 * PhaseCard component for displaying learning phase information
	 *
	 * LEARNING NOTE: This demonstrates Svelte 5 component best practices:
	 * - Props for dynamic data
	 * - Snippets (Svelte 5) for flexible content (replaces slots)
	 * - Computed classes based on state with $derived
	 * - Conditional rendering with svelte:element
	 */

	/** @type {{ phaseNumber: number | string, title: string, status?: PhaseStatus, href?: string, children?: any }} */
	let { phaseNumber, title, status = Status.COMING_SOON, href = undefined, children } = $props();

	// Determine card classes based on status
	const baseClasses = 'rounded-lg border-2 p-6 transition-all';

	const cardClasses = $derived(() => {
		if (status === Status.COMPLETE && href) {
			// Complete + clickable: interactive
			return `${baseClasses} border-gray-700 bg-gray-800 hover:border-blue-500 hover:bg-gray-750 cursor-pointer`;
		} else if (status === Status.IN_PROGRESS && href) {
			// In progress: yellow accent
			return `${baseClasses} border-yellow-600 bg-gray-800 hover:border-yellow-500 hover:bg-gray-750 cursor-pointer`;
		} else {
			// Coming soon / no link: muted
			return `${baseClasses} border-gray-700 bg-gray-800 opacity-60`;
		}
	});

	const titleClasses = $derived(() => {
		return status === Status.COMPLETE || status === Status.IN_PROGRESS ? 'text-blue-400' : 'text-gray-400';
	});

	const textClasses = $derived(() => {
		return status === Status.COMPLETE || status === Status.IN_PROGRESS ? 'text-gray-300' : 'text-gray-400';
	});

	const badge = $derived(() => {
		return STATUS_CONFIG[status];
	});
</script>

<!--
	Render as <a> if href provided, otherwise <div>
	This is a common pattern for making components conditionally interactive
-->
<svelte:element this={href ? 'a' : 'div'} {href} class={cardClasses()}>
	<!-- Header with phase number and status badge -->
	<div class="mb-2 flex items-center justify-between">
		<h2 class="text-2xl font-bold text-white">Phase {phaseNumber}</h2>
		<span class="rounded-full {badge().classes} px-3 py-1 text-xs font-bold text-white">
			{badge().label}
		</span>
	</div>

	<!-- Title -->
	<h3 class="mb-3 text-lg font-semibold {titleClasses()}">{title}</h3>

	<!-- Content: Svelte 5 uses {@render children} instead of <slot> -->
	<div class="{textClasses()} text-sm">
		{@render children?.()}
	</div>
</svelte:element>
