// See https://svelte.dev/docs/kit/types#app.d.ts
import type { PublicUser } from '$lib/types';
import type { DB } from '$lib/server/db';

declare global {
	namespace App {
		interface Platform {
			env: Env;
			ctx: ExecutionContext;
			caches: CacheStorage;
			cf?: IncomingRequestCfProperties;
		}

		interface Locals {
			user: PublicUser | null;
			/** Request-scoped database (Neon Pool, or local PGlite in dev). */
			db: DB;
		}

		// interface PageData {}
		// interface PageState {}
	}
}

export {};
