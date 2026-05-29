<script lang="ts">
	import { enhance } from '$app/forms';

	type Card = {
		// id identifies which database row should be updated or deleted.
		id: number;
		// title is the required short label for the card.
		title: string;
		// description is optional extra detail. null means the card has no details yet.
		description: string | null;
		// position is not edited in this modal. Drag-and-drop will update it later.
		position: number;
	};

	// The parent card component passes in the database card row.
	let { card }: { card: Card } = $props();

	// This local state only controls whether the modal is visible in the browser.
	// It does not save anything to the database by itself.
	let open = $state(false);
</script>

<button
	type="button"
	onclick={() => (open = true)}
	class="mt-3 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
>
	Edit
</button>

{#if open}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
		<section class="w-full max-w-lg rounded-md bg-white p-6 shadow-xl">
			<header class="flex items-start justify-between gap-4">
				<div>
					<p class="text-sm font-medium text-blue-700">Edit card</p>
					<h2 class="mt-1 text-xl font-semibold text-gray-950">{card.title}</h2>
				</div>

				<button
					type="button"
					onclick={() => (open = false)}
					class="rounded-md px-2 py-1 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
				>
					Close
				</button>
			</header>

			<!-- This form posts to the dashboard's updateCard action.
			     cardId is hidden because the user edits the title/details, not the database id. -->
			<form method="post" action="?/updateCard" use:enhance class="mt-6 space-y-4">
				<input type="hidden" name="cardId" value={card.id} />

				<label class="block text-sm font-medium text-gray-800">
					Title
					<input
						name="title"
						value={card.title}
						required
						class="mt-2 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-blue-600 focus:ring-blue-600"
					/>
				</label>

				<label class="block text-sm font-medium text-gray-800">
					Description
					<textarea
						name="description"
						rows="4"
						class="mt-2 block w-full rounded-md border-gray-300 px-3 py-2 shadow-sm focus:border-blue-600 focus:ring-blue-600"
					>{card.description ?? ''}</textarea>
				</label>

				<div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
					<!-- formaction lets this button use a different server action than the main edit form. -->
					<button
						type="submit"
						formaction="?/deleteCard"
						class="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
					>
						Delete card
					</button>

					<button
						type="submit"
						class="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-800"
					>
						Save changes
					</button>
				</div>
			</form>
		</section>
	</div>
{/if}
