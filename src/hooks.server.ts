import { redirect } from '@sveltejs/kit';
import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { DATABASE_URL } from '$app/env/private';
import { canEdit, publicUser, resolveSession } from '$lib/server/auth';
import { publishDue } from '$lib/server/content';
import { openDb } from '$lib/server/db';
import { runContentMigrations } from '$lib/server/db/content-migrations';
import { seedIfEmpty } from '$lib/server/db/seed';

let lastPublishCheck = 0;

export const handle: Handle = async ({ event, resolve }) => {
	const path = event.url.pathname;

	// Static brand assets and the favicon don't need a database connection.
	if (path.startsWith('/brand/') || path.startsWith('/images/') || path === '/favicon.svg') return resolve(event);

	const { db, close } = await openDb(DATABASE_URL);
	event.locals.db = db;
	try {
		await seedIfEmpty(db);
		await runContentMigrations(db);
		// Scheduled publishing (production: Cron Trigger). Checked at most once a minute per isolate.
		if (Date.now() - lastPublishCheck > 60_000) {
			lastPublishCheck = Date.now();
			await publishDue(db);
		}

		const user = await resolveSession(event.cookies, db);
		event.locals.user = user ? publicUser(user) : null;

		// Role guard: the CMS is for admins and editors only.
		if (path.startsWith('/admin') || path.startsWith('/preview') || path.startsWith('/api/uploads')) {
			if (!event.locals.user) redirect(303, `/login?next=${encodeURIComponent(path + event.url.search)}`);
			if (!canEdit(event.locals.user.role)) redirect(303, '/learn');
		}
		// The learning area needs an account; access rules (paused/refunded) live in its layout.
		if (path.startsWith('/learn') && !event.locals.user) redirect(303, `/login?next=${encodeURIComponent(path)}`);

		const response = await resolve(event);

		// Security headers (CSP itself is configured in vite.config.ts so SvelteKit can add nonces).
		response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
		response.headers.set('X-Content-Type-Options', 'nosniff');
		response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
		response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
		if (['/admin', '/learn', '/preview', '/demo-betaling', '/checkout'].some((p) => path.startsWith(p))) {
			response.headers.set('X-Robots-Tag', 'noindex, nofollow');
		}
		return response;
	} finally {
		// On Workers a Neon Pool must not outlive its request.
		const done = close();
		if (event.platform?.ctx) event.platform.ctx.waitUntil(done);
		else await done;
	}
};

export const handleError: HandleServerError = ({ kind, error }) => {
	if (kind === 'unknown') {
		// A malformed id in a URL or form (Postgres "invalid input syntax for type uuid") is a 404, not a crash.
		const code = (error as { code?: string; cause?: { code?: string } })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;
		if (code === '22P02') return { status: 404, message: 'Niet gevonden.' };
		console.error('[fdm]', error);
		return { message: 'Er ging iets mis aan onze kant.' };
	}
	if (kind === 'framework' && error.status === 404) return { message: 'Deze pagina bestaat (nog) niet.' };
};
