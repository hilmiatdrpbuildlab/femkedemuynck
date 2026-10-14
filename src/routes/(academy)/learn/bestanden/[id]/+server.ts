import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { learnerAccess } from '$lib/server/commerce';
import { useDb } from '$lib/server/db';
import { lessonResources, media } from '$lib/server/db/schema';
import { storage, verifySignedPath } from '$lib/server/storage';
import { slugify } from '$lib/utils';
import type { RequestHandler } from './$types';

// Private downloads: only through a short-lived signed URL, and only for enrolled students.
export const GET: RequestHandler = async ({ params, url, locals }) => {
	if (!(await verifySignedPath(url.pathname, url.searchParams.get('token')))) error(403, 'Deze downloadlink is verlopen. Open de les opnieuw.');
	const db = useDb();
	const [resource] = await db.select().from(lessonResources).where(eq(lessonResources.id, params.id)).limit(1);
	if (!resource) error(404, 'Bestand niet gevonden.');
	if (locals.user?.role === 'student' && (await learnerAccess(locals.user.id)).state !== 'active') error(403, 'Geen toegang.');

	// A real file in the private bucket: hand out a presigned URL (5 minutes), or stream it from the fallback store.
	if (resource.mediaId) {
		const [m] = await db.select().from(media).where(eq(media.id, resource.mediaId)).limit(1);
		if (!m) error(404, 'Bestand niet gevonden.');
		const presigned = await storage.downloadUrl(m.bucket, m.storageKey, m.filename);
		if (presigned) redirect(302, presigned);
		const obj = await storage.get(m.bucket, m.storageKey);
		if (!obj) error(404, 'Bestand niet gevonden.');
		return new Response(obj.body, {
			headers: { 'content-type': m.mime, 'content-disposition': `attachment; filename="${m.filename}"`, 'cache-control': 'private, no-store' }
		});
	}
	// Seeded demo resource without a file yet.
	return new Response(resource.content, {
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'content-disposition': `attachment; filename="${slugify(resource.label)}-demo.txt"`,
			'cache-control': 'private, no-store'
		}
	});
};
