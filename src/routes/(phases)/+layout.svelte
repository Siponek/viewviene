<script>
	/**
	 * Phase Layout - Provides consistent navigation for all phase pages
	 *
	 * LEARNING NOTE: SvelteKit layouts wrap child pages and provide:
	 * - Shared UI elements (nav, header, footer)
	 * - Consistent styling
	 * - Navigation between phases
	 *
	 * This layout is in a route group (phases) so it applies to all
	 * /phase1, /phase2, etc. routes but NOT to the root / route.
	 */
</script>

<div class="min-h-screen bg-gray-900">
	<!-- Navigation Header -->
	<nav class="border-b border-gray-700 bg-gray-800">
		<div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
			<!-- Back to phases link -->
			<a
				href="/"
				class="flex items-center gap-2 text-gray-300 transition-colors hover:text-white"
			>
				<svg
					class="h-5 w-5"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M15 19l-7-7 7-7"
					/>
				</svg>
				<span>All Phases</span>
			</a>

			<!-- Title -->
			<h1 class="text-xl font-bold text-white">WebGPU Learning</h1>

			<!-- Placeholder for future phase navigation -->
			<div class="w-24"></div>
		</div>
	</nav>

	<!-- Page Content -->
	<main>
		<slot />
	</main>
</div>
