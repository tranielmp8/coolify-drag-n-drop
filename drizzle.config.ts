import { defineConfig } from 'drizzle-kit';

// Drizzle Kit commands run outside SvelteKit, so this reads DATABASE_URL from process.env.
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');

export default defineConfig({
	// Drizzle starts here, then follows exports like auth.schema.ts from schema.ts.
	schema: './src/lib/server/db/schema.ts',

	// This project is using PostgreSQL.
	dialect: 'postgresql',

	// Drizzle Kit uses this connection when running db:push, db:migrate, and db:studio.
	dbCredentials: { url: process.env.DATABASE_URL },

	// verbose prints more detail, and strict asks before risky schema changes.
	verbose: true,
	strict: true
});
