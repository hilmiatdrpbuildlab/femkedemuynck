import { error } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { media } from '$lib/server/db/schema';
import { storage } from '$lib/server/storage';
import type { RequestHandler } from './$types';

// Public bucket only, cached hard at the edge. Private files go through short-lived signed URLs instead.
export const GET: RequestHandler = async ({ params }) => {
	const [m] = await useDb().select().from(media).where(and(eq(media.id, params.id), eq(media.bucket, 'public'), eq(media.status, 'ready'))).limit(1);
	if (!m) error(404, 'Niet gevonden.');
	const obj = await storage.get('public', m.storageKey);
	if (!obj) error(404, 'Niet gevonden.');
	return new Response(obj.body, {
		headers: { 'content-type': m.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' }
	});
};
