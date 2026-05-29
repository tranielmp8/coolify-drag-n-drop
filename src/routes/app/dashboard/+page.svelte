<script lang="ts">
	import { enhance } from '$app/forms';
	import KanbanBoard from '$lib/components/KanbanBoard.svelte';
	import type { ActionData, PageServerData } from './$types';

	// data comes from the load function in +page.server.ts.
	let { data, form }: { data: PageServerData; form: ActionData } = $props();
</script>

<main class="min-h-screen bg-gray-50 px-6 py-8">
	<div class="mx-auto max-w-5xl">
		<header
			class="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-center sm:justify-between"
		>
			<div>
				<p class="text-sm font-medium text-blue-700">Dashboard</p>
				<h1 class="mt-1 text-3xl font-semibold text-gray-950">Welcome | {data.user.name}</h1>
				<p class="mt-2 text-gray-600">{data.user.email}</p>
				<a
					href="/app/archive"
					class="mt-3 inline-block text-sm font-medium text-blue-700 hover:text-blue-800"
				>
					View archived boards
				</a>
			</div>

			<!-- Logout is a POST so signing out is an intentional form action. -->
			<form method="post" action="/auth/logout">
				<button
					type="submit"
					class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm transition hover:bg-gray-100"
				>
					Sign out
				</button>
			</form>
		</header>

		<section class="border-b border-gray-200 py-6">
			<h2 class="text-lg font-semibold text-gray-950">Create a board</h2>

			<!-- This form calls the createBoard action in +page.server.ts. -->
			<form
				method="post"
				action="?/createBoard"
				use:enhance
				class="mt-4 flex flex-col gap-3 sm:flex-row"
			>
				<label class="flex-1 text-sm font-medium text-gray-800">
					Board name
					<input
						name="name"
						value={form?.name ?? ''}
						placeholder="Product roadmap"
						required
						class="mt-2 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-blue-600 focus:ring-blue-600"
					/>
				</label>

				<button
					type="submit"
					class="self-end rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
				>
					Create board
				</button>
			</form>

			{#if form?.message}
				<p class="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
					{form.message}
				</p>
			{/if}
		</section>

		<section class="py-10">
			{#each data.boards as board (board.id)}
				<KanbanBoard {board} />
			{:else}
				<div class="rounded-md border border-dashed border-gray-300 bg-white p-8">
					<p class="text-sm font-medium text-gray-500">Next learning step</p>
					<h2 class="mt-2 text-xl font-semibold text-gray-950">No boards yet</h2>
					<p class="mt-2 max-w-2xl text-gray-600">
						The dashboard now loads boards from the database for the signed-in user. The next step
						is adding a form action to create your first board.
					</p>
				</div>
			{/each}
		</section>
	</div>
</main>
