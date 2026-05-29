<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import TodoCard from './TodoCard.svelte';

	type Card = {
		// id is the database primary key for this card.
		id: number;
		// title is the short card label shown in the column.
		title: string;
		// description is optional longer detail for the card.
		description: string | null;
		// position stores this card's saved order inside its column.
		position: number;
	};

	type Column = {
		// id is the database primary key for this column.
		id: number;
		// name is the column heading, like "Todo" or "Done".
		name: string;
		// position stores this column's left-to-right order on the board.
		position: number;
		// cards are the todo cards that belong inside this column.
		cards: Card[];
	};

	// A KanbanColumn groups cards that share the same workflow status.
	let { column }: { column: Column } = $props();

	// This state only controls the visual highlight while a card is over the column.
	let isDragOver = $state(false);

	async function handleDrop(event: DragEvent) {
		event.preventDefault();
		isDragOver = false;

		const cardId = event.dataTransfer?.getData('text/plain');

		if (!cardId) return;

		const formData = new FormData();
		formData.set('cardId', cardId);
		formData.set('targetColumnId', String(column.id));

		// Drag-and-drop is a browser interaction, but the final move is saved by the server action.
		// invalidateAll reloads the dashboard data after the database update succeeds.
		const response = await fetch('?/moveCard', {
			method: 'POST',
			body: formData
		});

		if (response.ok) {
			await invalidateAll();
		}
	}
</script>

<div
	role="region"
	aria-label={`${column.name} column drop zone`}
	ondragover={(event) => event.preventDefault()}
	ondragenter={() => (isDragOver = true)}
	ondragleave={() => (isDragOver = false)}
	ondrop={handleDrop}
	class={[
		'flex min-h-64 min-w-72 flex-col rounded-md border bg-gray-100',
		isDragOver ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
	]}
>
	<header class="border-b border-gray-200 px-4 py-3">
		<h3 class="font-medium text-gray-950">{column.name}</h3>
		<p class="mt-1 text-xs text-gray-500">{column.cards.length} cards</p>
	</header>

	<div class="flex flex-1 flex-col gap-3 p-3">
		{#each column.cards as card (card.id)}
			<TodoCard {card} />
		{:else}
			<p class="rounded-md border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500">
				No cards in this column.
			</p>
		{/each}
	</div>

	<!-- This form adds a new card to this specific column. -->
	<form method="post" action="?/createCard" use:enhance class="border-t border-gray-200 p-3">
		<!-- columnId is hidden because the user does not need to type it.
		     The server still validates ownership before trusting it. -->
		<input type="hidden" name="columnId" value={column.id} />

		<label class="block text-sm font-medium text-gray-800">
			New card
			<input
				name="title"
				placeholder="Card title"
				required
				class="mt-2 block w-full rounded-md border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-600 focus:ring-blue-600"
			/>
		</label>

		<label class="mt-3 block text-sm font-medium text-gray-800">
			Description
			<textarea
				name="description"
				rows="2"
				placeholder="Optional details"
				class="mt-2 block w-full rounded-md border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-600 focus:ring-blue-600"
			></textarea>
		</label>

		<button
			type="submit"
			class="mt-3 w-full rounded-md bg-blue-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-800"
		>
			Add card
		</button>
	</form>
</div>
