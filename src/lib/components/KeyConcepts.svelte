<script>
	/**
	 * KeyConcepts component for displaying important concepts in a grid layout
	 *
	 * @component
	 * @example
	 * <KeyConcepts>
	 *   <ConceptSection title="Objects" color="blue">
	 *     <li>Device - GPU connection</li>
	 *   </ConceptSection>
	 * </KeyConcepts>
	 */

	/** @type {{ children?: any }} */
	let { children } = $props();
</script>

<div class="mt-12 rounded-lg bg-gray-800 p-6">
	<h3 class="mb-4 text-2xl font-semibold text-white">Key Concepts</h3>
	<div class="grid gap-4 md:grid-cols-2">
		{@render children?.()}
	</div>
</div>
