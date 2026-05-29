<script lang="ts">
	import { enhance } from '$app/forms';
	import KanbanColumn from './KanbanColumn.svelte';

	type Card = {
		// id is the database primary key for this card.
		id: number;
		// title is the short card label.
		title: string;
		// description is optional longer detail for the card.
		description: string | null;
		// position stores this card's saved order inside its column.
		position: number;
	};

	type Column = {
		// id is the database primary key for this column.
		id: number;
		// name is the column heading.
		name: string;
		// position stores this column's left-to-right order on the board.
		position: number;
		// cards are nested under the column because each card belongs to one column.
		cards: Card[];
	};

	type Board = {
		// id is the database primary key for this board.
		id: number;
		// name is the board title shown to the user.
		name: string;
		// columns are nested under the board because each column belongs to one board.
		columns: Column[];
	};

	// KanbanBoard is the parent display component for one board.
	// The dashboard loads the board data on the server, then passes it here.
	let { board }: { board: Board } = $props();
</script>

<section class="space-y-4 py-6">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
		<div>
			<h2 class="text-xl font-semibold text-gray-950">{board.name}</h2>
			<p class="mt-1 text-sm text-gray-500">{board.columns.length} columns</p>
		</div>

		<!-- Archiving hides the board from the dashboard without deleting its cards.
		     You can restore or permanently delete archived boards from /app/archive. -->
		<form method="post" action="?/archiveBoard" use:enhance>
			<input type="hidden" name="boardId" value={board.id} />
			<button
				type="submit"
				class="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
			>
				Archive board
			</button>
		</form>
	</div>

	<div class="flex gap-4 overflow-x-auto pb-4">
		{#each board.columns as column (column.id)}
			<KanbanColumn {column} />
		{:else}
			<div class="rounded-md border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-500">
				This board does not have columns yet.
			</div>
		{/each}
	</div>
</section>
