import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { and, eq, isNull, max } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { board, boardColumn, todoCard } from '$lib/server/db/schema';

// This load function protects the dashboard.
// It runs on the server before Svelte renders the page.
export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) {
		return redirect(302, '/auth/login');
	}

	// Query only boards owned by the signed-in user.
	// archivedAt: null means the board is active and belongs on the dashboard.
	// The nested "with" blocks load columns and cards in one structured query.
	const boards = await db.query.board.findMany({
		where: and(eq(board.userId, event.locals.user.id), isNull(board.archivedAt)),
		orderBy: (boards, { asc }) => [asc(boards.createdAt)],
		with: {
			columns: {
				orderBy: (columns, { asc }) => [asc(columns.position)],
				with: {
					cards: {
						orderBy: (cards, { asc }) => [asc(cards.position)]
					}
				}
			}
		}
	});

	// Return only the user fields the browser needs.
	// The full session object stays on the server in event.locals.
	return {
		user: {
			id: event.locals.user.id,
			name: event.locals.user.name,
			email: event.locals.user.email
		},
		boards
	};
};

export const actions: Actions = {
	createBoard: async (event) => {
		if (!event.locals.user) {
			return redirect(302, '/auth/login');
		}

		const formData = await event.request.formData();
		const name = formData.get('name')?.toString().trim() ?? '';

		if (!name) {
			return fail(400, {
				message: 'Board name is required.',
				name
			});
		}

		// returning() gives us the new board id so we can attach default columns to it.
		const [createdBoard] = await db
			.insert(board)
			.values({
				userId: event.locals.user.id,
				name
			})
			.returning({ id: board.id });

		// Every new board starts with the standard Kanban workflow columns.
		await db.insert(boardColumn).values([
			{ boardId: createdBoard.id, name: 'Todo', position: 0 },
			{ boardId: createdBoard.id, name: 'In Progress', position: 1 },
			{ boardId: createdBoard.id, name: 'Done', position: 2 }
		]);

		return redirect(303, '/app/dashboard');
	},
	archiveBoard: async (event) => {
		if (!event.locals.user) {
			return redirect(302, '/auth/login');
		}

		const formData = await event.request.formData();
		const boardId = Number(formData.get('boardId'));

		// boardId comes from a hidden input, so validate it before using it.
		if (!Number.isInteger(boardId) || boardId <= 0) {
			return fail(400, { message: 'A valid board is required.' });
		}

		// Archiving is a soft delete.
		// The board, columns, and cards stay in the database, but the dashboard no longer shows them.
		const archivedBoards = await db
			.update(board)
			.set({
				archivedAt: new Date(),
				updatedAt: new Date()
			})
			.where(and(eq(board.id, boardId), eq(board.userId, event.locals.user.id)))
			.returning({ id: board.id });

		if (!archivedBoards[0]) {
			return fail(403, { message: 'You do not have access to that board.' });
		}

		return redirect(303, '/app/dashboard');
	},
	createCard: async (event) => {
		if (!event.locals.user) {
			return redirect(302, '/auth/login');
		}

		const formData = await event.request.formData();
		const columnId = Number(formData.get('columnId'));
		const title = formData.get('title')?.toString().trim() ?? '';
		const description = formData.get('description')?.toString().trim() ?? '';

		// columnId comes from a hidden input in the browser.
		// Hidden inputs are convenient, but users can still edit them, so the server must validate it.
		if (!Number.isInteger(columnId) || columnId <= 0) {
			return fail(400, { message: 'A valid column is required.', title, description });
		}

		if (!title) {
			return fail(400, { message: 'Card title is required.', title, description });
		}

		// This query proves the column belongs to a board owned by the signed-in user.
		// Without this ownership check, one user could try to add cards to another user's column.
		const column = await db
			.select({ id: boardColumn.id })
			.from(boardColumn)
			.innerJoin(board, eq(boardColumn.boardId, board.id))
			.where(and(eq(boardColumn.id, columnId), eq(board.userId, event.locals.user.id)))
			.limit(1);

		if (!column[0]) {
			return fail(403, { message: 'You do not have access to that column.', title, description });
		}

		// New cards go at the bottom of the column.
		// We find the current largest position, then add 1 for the new card.
		const [positionResult] = await db
			.select({ lastPosition: max(todoCard.position) })
			.from(todoCard)
			.where(eq(todoCard.columnId, columnId));

		const nextPosition = (positionResult.lastPosition ?? -1) + 1;

		await db.insert(todoCard).values({
			columnId,
			title,
			description: description || null,
			position: nextPosition
		});

		return redirect(303, '/app/dashboard');
	},
	updateCard: async (event) => {
		if (!event.locals.user) {
			return redirect(302, '/auth/login');
		}

		const formData = await event.request.formData();
		const cardId = Number(formData.get('cardId'));
		const title = formData.get('title')?.toString().trim() ?? '';
		const description = formData.get('description')?.toString().trim() ?? '';

		if (!Number.isInteger(cardId) || cardId <= 0) {
			return fail(400, { message: 'A valid card is required.', title, description });
		}

		if (!title) {
			return fail(400, { message: 'Card title is required.', title, description });
		}

		// Verify ownership before updating.
		// The card belongs to a column, the column belongs to a board, and the board belongs to a user.
		const ownedCard = await db
			.select({ id: todoCard.id })
			.from(todoCard)
			.innerJoin(boardColumn, eq(todoCard.columnId, boardColumn.id))
			.innerJoin(board, eq(boardColumn.boardId, board.id))
			.where(and(eq(todoCard.id, cardId), eq(board.userId, event.locals.user.id)))
			.limit(1);

		if (!ownedCard[0]) {
			return fail(403, { message: 'You do not have access to that card.', title, description });
		}

		await db
			.update(todoCard)
			.set({
				title,
				description: description || null,
				updatedAt: new Date()
			})
			.where(eq(todoCard.id, cardId));

		return redirect(303, '/app/dashboard');
	},
	deleteCard: async (event) => {
		if (!event.locals.user) {
			return redirect(302, '/auth/login');
		}

		const formData = await event.request.formData();
		const cardId = Number(formData.get('cardId'));

		if (!Number.isInteger(cardId) || cardId <= 0) {
			return fail(400, { message: 'A valid card is required.' });
		}

		// Deleting also needs an ownership check for the same reason updating does.
		const ownedCard = await db
			.select({ id: todoCard.id })
			.from(todoCard)
			.innerJoin(boardColumn, eq(todoCard.columnId, boardColumn.id))
			.innerJoin(board, eq(boardColumn.boardId, board.id))
			.where(and(eq(todoCard.id, cardId), eq(board.userId, event.locals.user.id)))
			.limit(1);

		if (!ownedCard[0]) {
			return fail(403, { message: 'You do not have access to that card.' });
		}

		await db.delete(todoCard).where(eq(todoCard.id, cardId));

		return redirect(303, '/app/dashboard');
	},
	moveCard: async (event) => {
		if (!event.locals.user) {
			return redirect(302, '/auth/login');
		}

		const formData = await event.request.formData();
		const cardId = Number(formData.get('cardId'));
		const targetColumnId = Number(formData.get('targetColumnId'));

		if (!Number.isInteger(cardId) || cardId <= 0) {
			return fail(400, { message: 'A valid card is required.' });
		}

		if (!Number.isInteger(targetColumnId) || targetColumnId <= 0) {
			return fail(400, { message: 'A valid target column is required.' });
		}

		// Check that the dragged card belongs to the current user through board ownership.
		const ownedCard = await db
			.select({ id: todoCard.id })
			.from(todoCard)
			.innerJoin(boardColumn, eq(todoCard.columnId, boardColumn.id))
			.innerJoin(board, eq(boardColumn.boardId, board.id))
			.where(and(eq(todoCard.id, cardId), eq(board.userId, event.locals.user.id)))
			.limit(1);

		if (!ownedCard[0]) {
			return fail(403, { message: 'You do not have access to that card.' });
		}

		// Check that the target column also belongs to the same signed-in user.
		const ownedTargetColumn = await db
			.select({ id: boardColumn.id })
			.from(boardColumn)
			.innerJoin(board, eq(boardColumn.boardId, board.id))
			.where(and(eq(boardColumn.id, targetColumnId), eq(board.userId, event.locals.user.id)))
			.limit(1);

		if (!ownedTargetColumn[0]) {
			return fail(403, { message: 'You do not have access to that column.' });
		}

		// This first drag-and-drop version moves the card to the bottom of the target column.
		// Reordering inside an exact drop position can build on this same position field later.
		const [positionResult] = await db
			.select({ lastPosition: max(todoCard.position) })
			.from(todoCard)
			.where(eq(todoCard.columnId, targetColumnId));

		const nextPosition = (positionResult.lastPosition ?? -1) + 1;

		await db
			.update(todoCard)
			.set({
				columnId: targetColumnId,
				position: nextPosition,
				updatedAt: new Date()
			})
			.where(eq(todoCard.id, cardId));

		return { moved: true };
	}
};
