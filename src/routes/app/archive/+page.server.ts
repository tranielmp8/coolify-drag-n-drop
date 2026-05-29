import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { and, eq, isNotNull } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { board } from '$lib/server/db/schema';

// The archive page is protected just like the dashboard.
// It only shows archived boards owned by the signed-in user.
export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) {
		return redirect(302, '/auth/login');
	}

	const boards = await db.query.board.findMany({
		where: and(eq(board.userId, event.locals.user.id), isNotNull(board.archivedAt)),
		orderBy: (boards, { desc }) => [desc(boards.archivedAt)]
	});

	return { boards };
};

export const actions: Actions = {
	restoreBoard: async (event) => {
		if (!event.locals.user) {
			return redirect(302, '/auth/login');
		}

		const formData = await event.request.formData();
		const boardId = Number(formData.get('boardId'));

		if (!Number.isInteger(boardId) || boardId <= 0) {
			return fail(400, { message: 'A valid board is required.' });
		}

		// Restoring clears archivedAt, which makes the board appear on the dashboard again.
		const restoredBoards = await db
			.update(board)
			.set({
				archivedAt: null,
				updatedAt: new Date()
			})
			.where(and(eq(board.id, boardId), eq(board.userId, event.locals.user.id)))
			.returning({ id: board.id });

		if (!restoredBoards[0]) {
			return fail(403, { message: 'You do not have access to that board.' });
		}

		return redirect(303, '/app/archive');
	},
	deleteBoard: async (event) => {
		if (!event.locals.user) {
			return redirect(302, '/auth/login');
		}

		const formData = await event.request.formData();
		const boardId = Number(formData.get('boardId'));

		if (!Number.isInteger(boardId) || boardId <= 0) {
			return fail(400, { message: 'A valid board is required.' });
		}

		// Permanent delete is only offered from the archive page.
		// Cascading foreign keys delete the board's columns and cards too.
		const deletedBoards = await db
			.delete(board)
			.where(
				and(
					eq(board.id, boardId),
					eq(board.userId, event.locals.user.id),
					isNotNull(board.archivedAt)
				)
			)
			.returning({ id: board.id });

		if (!deletedBoards[0]) {
			return fail(403, { message: 'You do not have access to that archived board.' });
		}

		return redirect(303, '/app/archive');
	}
};
