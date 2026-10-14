import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { config } from '$lib/server/config';
import { verifyToken } from '$lib/server/crypto';
import { useDb } from '$lib/server/db';
import { media } from '$lib/server/db/schema';
import { MAX_UPLOAD_BYTES, storage } from '$lib/server/storage';
import type { RequestHandler } from './$types';

/** Step 2 (only without Neon object storage): receive the bytes and keep them in Postgres. */
export const PUT: RequestHandler = async ({ params, url, request }) => {
	if (!(await verifyToken(config.storageSecret, `upload:${params.id}`, url.searchParams.get('token') ?? ''))) error(403, 'Upload-link verlopen.');
	const [m] = await useDb().select().from(media).where(eq(media.id, params.id)).limit(1);
	if (!m || m.status !== 'pending') error(404, 'Upload niet gevonden.');
	const bytes = new Uint8Array(await request.arrayBuffer());
	if (bytes.byteLength > MAX_UPLOAD_BYTES) error(413, 'Te groot.');
	await storage.put(m.bucket, m.storageKey, bytes, m.mime);
	return json({ ok: true });
};
