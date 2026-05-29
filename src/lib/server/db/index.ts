import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { env } from '$env/dynamic/private';

// The app cannot talk to the database without this private connection string.
if (!env.DATABASE_URL) throw new Error('DATABASE_URL is not set');

// postgres creates the low-level PostgreSQL connection client.
const client = postgres(env.DATABASE_URL);

// drizzle wraps the PostgreSQL client and gives us typed queries based on schema.ts.
export const db = drizzle(client, { schema });
