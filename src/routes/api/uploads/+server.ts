import { error, json } from '@sveltejs/kit';
import { row } from '$lib/server/db/store';
import { useDb } from '$lib/server/db';
import { media } from '$lib/server/db/schema';
import { ALLOWED_MIME, MAX_UPLOAD_BYTES, storage } from '$lib/server/storage';
import type { Bucket } from '$lib/types';
import { slugify } from '$lib/utils';
import type { RequestHandler } from './$types';

/**
 * Step 1 of an upload (CMS only, guarded in hooks): register the file and hand back where to PUT it.
 * With Neon object storage that is a presigned URL, so the file goes straight from the browser
 * to the bucket and never through the Worker.
 */
export const POST: RequestHandler = async ({ request }) => {
	const b = (await request.json().catch(() => ({}))) as {
		filename?: string; mime?: string; size?: number; bucket?: Bucket; alt?: string; width?: number; height?: number;
	};
	const mime = String(b.mime ?? '');
	const size = Number(b.size ?? 0);
	const bucket: Bucket = b.bucket === 'private' ? 'private' : 'public';
	const alt = String(b.alt ?? '').trim();
	if (!ALLOWED_MIME.includes(mime)) error(400, 'Alleen afbeeldingen (jpg, png, webp, avif, gif), pdf, docx en xlsx.');
	if (!size || size > MAX_UPLOAD_BYTES) error(400, 'Dit bestand is groter dan 25 MB.');
	if (bucket === 'public' && mime.startsWith('image/') && alt.length < 3) error(400, 'Beschrijf de afbeelding in een alt-tekst. Zo is ze ook toegankelijk voor schermlezers.');

	const name = String(b.filename ?? 'bestand');
	const ext = (name.split('.').pop() ?? 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
	const base = slugify(name.replace(/\.[^.]+$/, '')) || 'bestand';
	const m = {
		...row(),
		storageKey: `${new Date().getFullYear()}/${Date.now().toString(36)}-${base}.${ext}`,
		bucket,
		filename: `${base}.${ext}`,
		mime,
		width: Number(b.width) || null,
		height: Number(b.height) || null,
		alt,
		size,
		status: 'pending' as const
	};
	await useDb().insert(media).values(m);
	const { url, direct } = await storage.uploadUrl(bucket, m.storageKey, m.id);
	return json({ id: m.id, url, direct });
};
