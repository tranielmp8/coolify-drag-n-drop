<script lang="ts">
	import TodoModal from './TodoModal.svelte';

	type Card = {
		// id is the database primary key. Svelte also uses it as the stable each-block key.
		id: number;
		// title is the short text shown at the top of the card.
		title: string;
		// description is optional longer detail, like notes or acceptance criteria.
		description: string | null;
		// position stores this card's saved order inside its column.
		position: number;
	};

	// A TodoCard is one draggable item in a column.
	// Drag behavior comes later; for now it only displays database data.
	let { card }: { card: Card } = $props();

	function handleDragStart(event: DragEvent) {
		// dataTransfer is the browser's built-in way to carry data during a drag.
		// We only store the card id; the server will look up the trusted row.
		event.dataTransfer?.setData('text/plain', String(card.id));
	}
</script>

<article
	draggable="true"
	ondragstart={handleDragStart}
	class="cursor-grab rounded-md border border-gray-200 bg-white p-4 shadow-sm active:cursor-grabbing"
>
	<h4 class="font-medium text-gray-950">{card.title}</h4>

	{#if card.description}
		<p class="mt-2 text-sm text-gray-600">{card.description}</p>
	{/if}

	<TodoModal {card} />
</article>
