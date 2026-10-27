import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { media } from '$lib/server/db/schema';
import { audit, nowIso } from '$lib/server/db/store';
import { mediaUrl, storage } from '$lib/server/storage';
import type { RequestHandler } from './$types';

/** Step 3: confirm the object really landed in storage, then mark the media row ready. */
export const POST: RequestHandler = async ({ params, locals }) => {
	const db = useDb();
	const [m] = await db.select().from(media).where(eq(media.id, params.id)).limit(1);
	if (!m) error(404, 'Upload niet gevonden.');
	// Object storage can take a moment before a fresh PUT is visible: retry briefly.
	let found = false;
	for (let i = 0; i < 5 && !found; i++) {
		if (i) await new Promise((r) => setTimeout(r, 400 * i));
		found = await storage.exists(m.bucket, m.storageKey);
	}
	if (!found) error(409, 'Het bestand kwam niet aan in de opslag. Probeer opnieuw.');
	await db.update(media).set({ status: 'ready', updatedAt: nowIso() }).where(eq(media.id, m.id));
	await audit(locals.user!.id, 'media.upload', m.filename);
	return json({ id: m.id, filename: m.filename, url: mediaUrl(m), bucket: m.bucket });
};
