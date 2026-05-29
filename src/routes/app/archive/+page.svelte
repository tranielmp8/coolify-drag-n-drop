<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData } from './$types';

	// data.boards comes from the archive page server load.
	let { data }: { data: PageServerData } = $props();
</script>

<main class="min-h-screen bg-gray-50 px-6 py-8">
	<div class="mx-auto max-w-5xl">
		<header class="border-b border-gray-200 pb-6">
			<a href="/app/dashboard" class="text-sm font-medium text-blue-700 hover:text-blue-800">
				Back to dashboard
			</a>
			<h1 class="mt-3 text-3xl font-semibold text-gray-950">Archived boards</h1>
			<p class="mt-2 text-gray-600">Restore old boards or permanently delete them.</p>
		</header>

		<section class="py-8">
			{#each data.boards as board (board.id)}
				<article class="mb-4 rounded-md border border-gray-200 bg-white p-5 shadow-sm">
					<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<h2 class="text-lg font-semibold text-gray-950">{board.name}</h2>
							<p class="mt-1 text-sm text-gray-500">
								Archived {board.archivedAt?.toLocaleString()}
							</p>
						</div>

						<div class="flex flex-col gap-2 sm:flex-row">
							<!-- Restore is a soft-delete reversal. It makes archivedAt null again. -->
							<form method="post" action="?/restoreBoard" use:enhance>
								<input type="hidden" name="boardId" value={board.id} />
								<button
									type="submit"
									class="w-full rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-800 sm:w-auto"
								>
									Restore
								</button>
							</form>

							<!-- Permanent delete removes the board, its columns, and its cards. -->
							<form method="post" action="?/deleteBoard" use:enhance>
								<input type="hidden" name="boardId" value={board.id} />
								<button
									type="submit"
									class="w-full rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 sm:w-auto"
								>
									Delete forever
								</button>
							</form>
						</div>
					</div>
				</article>
			{:else}
				<div class="rounded-md border border-dashed border-gray-300 bg-white p-8">
					<h2 class="text-xl font-semibold text-gray-950">No archived boards</h2>
					<p class="mt-2 text-gray-600">Archived boards will show up here.</p>
				</div>
			{/each}
		</section>
	</div>
</main>
