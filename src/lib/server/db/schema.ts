import { relations } from 'drizzle-orm';
import { pgTable, serial, integer, text, timestamp, index } from 'drizzle-orm/pg-core';
import { user } from './auth.schema';

// This is a small starter app table. Drizzle uses this TypeScript object to know
// what columns should exist in the PostgreSQL "task" table.
export const task = pgTable('task', {
	// serial creates an auto-incrementing integer id. primaryKey marks it as the row's unique identifier.
	id: serial('id').primaryKey(),

	// notNull means every task must have a title before it can be saved.
	title: text('title').notNull(),

	// priority is required, but default(1) lets new rows use priority 1 if no value is provided.
	priority: integer('priority').notNull().default(1)
});

// A board is the top-level Kanban container.
// userId connects each board to the Better Auth user who owns it.
export const board = pgTable(
	'board',
	{
		id: serial('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		// archivedAt is null for active boards.
		// When it has a date, the board is hidden from the dashboard and shown on the archive page.
		archivedAt: timestamp('archived_at'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [index('board_user_id_idx').on(table.userId)]
);

// A board column is one vertical list on a Kanban board, such as "Todo" or "Done".
// position stores the left-to-right order of columns.
export const boardColumn = pgTable(
	'board_column',
	{
		id: serial('id').primaryKey(),
		boardId: integer('board_id')
			.notNull()
			.references(() => board.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		position: integer('position').notNull().default(0),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [index('board_column_board_id_idx').on(table.boardId)]
);

// A todo card is the item users will eventually drag between columns.
// position stores the card's order inside its current column.
export const todoCard = pgTable(
	'todo_card',
	{
		id: serial('id').primaryKey(),
		columnId: integer('column_id')
			.notNull()
			.references(() => boardColumn.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		description: text('description'),
		position: integer('position').notNull().default(0),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [index('todo_card_column_id_idx').on(table.columnId)]
);

// Relations describe how Drizzle should connect rows when querying related data.
// The database constraints above enforce ownership and cascading deletes.
export const boardRelations = relations(board, ({ one, many }) => ({
	user: one(user, {
		fields: [board.userId],
		references: [user.id]
	}),
	columns: many(boardColumn)
}));

export const boardColumnRelations = relations(boardColumn, ({ one, many }) => ({
	board: one(board, {
		fields: [boardColumn.boardId],
		references: [board.id]
	}),
	cards: many(todoCard)
}));

export const todoCardRelations = relations(todoCard, ({ one }) => ({
	column: one(boardColumn, {
		fields: [todoCard.columnId],
		references: [boardColumn.id]
	})
}));

// This pulls the Better Auth tables into the main schema file so Drizzle Kit
// sees both our app tables and the auth tables when running db:push or migrations.
export * from './auth.schema';
