/**
 * Database access.
 *
 * Production / staging: Neon Postgres through `@neondatabase/serverless` (WebSocket Pool, so
 * transactions work). On Workers a Pool must not outlive its request, so one is opened per request
 * in hooks.server.ts and closed when the response is done.
 *
 * Local development without DATABASE_URL: an embedded PGlite database in `.data/pglite`
 * (same SQL, same migrations). It is only loaded in dev, so it never enters the Worker bundle.
 */
import { getRequestEvent } from '$app/server';
import { dev } from '$app/env';
import { Pool } from '@neondatabase/serverless';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-serverless';
import * as schema from './schema';

export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;
export { schema };

export interface DbHandle {
	db: DB;
	close: () => Promise<void>;
}

const g = globalThis as typeof globalThis & { __fdmPglite?: Promise<DB> };

export async function openDb(databaseUrl: string | undefined): Promise<DbHandle> {
	if (databaseUrl) {
		const pool = new Pool({ connectionString: databaseUrl });
		const db = drizzleNeon({ client: pool, schema }) as unknown as DB;
		return { db, close: () => pool.end() };
	}
	if (dev) {
		const db = await (g.__fdmPglite ??= localDb());
		return { db, close: async () => {} };
	}
	throw new Error('DATABASE_URL is not set. Add your Neon connection string as a Wrangler secret.');
}

async function localDb(): Promise<DB> {
	const { PGlite } = await import('@electric-sql/pglite');
	const { drizzle } = await import('drizzle-orm/pglite');
	const { migrate } = await import('drizzle-orm/pglite/migrator');
	const { mkdirSync } = await import('node:fs');
	mkdirSync('.data', { recursive: true });
	const client = new PGlite('.data/pglite');
	const db = drizzle({ client, schema });
	await migrate(db, { migrationsFolder: 'drizzle' });
	console.info('[fdm] Using local PGlite database in .data/pglite (set DATABASE_URL to use Neon).');
	return db as unknown as DB;
}

/** The database for the current request (opened in hooks.server.ts). */
export function useDb(): DB {
	return getRequestEvent().locals.db;
}
