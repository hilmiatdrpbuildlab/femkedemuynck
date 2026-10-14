import { fail } from '@sveltejs/kit';
import { and, desc, eq, lt, sql } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { lessonResources, media, pages, posts } from '$lib/server/db/schema';
import { audit, nowIso } from '$lib/server/db/store';
import { mediaUrl, storage, storageMode } from '$lib/server/storage';
import type { Actions, PageServerLoad } from './$types';

/** Where is this file used? Pages and posts (by id in their JSON), covers, and course resources. */
async function usage(id: string): Promise<string[]> {
	const db = useDb();
	const [ps, ls, rs] = await Promise.all([
		db.select({ title: pages.title }).from(pages).where(sql`${pages.draft}::text like ${'%' + id + '%'} or ${pages.blocks}::text like ${'%' + id + '%'}`),
		db.select({ title: posts.title }).from(posts).where(sql`${posts.coverMediaId} = ${id} or ${posts.body}::text like ${'%' + id + '%'}`),
		db.select({ label: lessonResources.label }).from(lessonResources).where(eq(lessonResources.mediaId, id))
	]);
	return [...ps.map((p) => p.title), ...ls.map((p) => p.title.replace(/\*/g, '')), ...rs.map((r) => `werkblad “${r.label}”`)];
}

export const load: PageServerLoad = async () => {
	const db = useDb();
	// Uploads that were started but never confirmed (closed tab, failed PUT) are cleaned up after a day.
	await db.delete(media).where(and(eq(media.status, 'pending'), lt(media.createdAt, new Date(Date.now() - 86400_000).toISOString())));
	const list = await db.select().from(media).where(eq(media.status, 'ready')).orderBy(desc(media.createdAt));
	return {
		storageMode,
		media: await Promise.all(list.map(async (m) => ({ ...m, url: mediaUrl(m), usedOn: await usage(m.id) })))
	};
};

export const actions: Actions = {
	alt: async ({ request }) => {
		const f = await request.formData();
		const id = String(f.get('id'));
		const alt = String(f.get('alt') ?? '').trim();
		const [m] = await useDb().select().from(media).where(eq(media.id, id)).limit(1);
		if (!m) return fail(404, { message: 'Niet gevonden.' });
		if (m.bucket === 'public' && m.mime.startsWith('image/') && alt.length < 3) return fail(400, { message: 'Een alt-tekst is verplicht.' });
		await useDb().update(media).set({ alt, updatedAt: nowIso() }).where(eq(media.id, id));
		return { message: 'Alt-tekst bewaard.' };
	},
	delete: async ({ request, locals }) => {
		const id = String((await request.formData()).get('id'));
		const [m] = await useDb().select().from(media).where(eq(media.id, id)).limit(1);
		if (!m) return fail(404, { message: 'Niet gevonden.' });
		const used = await usage(id);
		if (used.length) return fail(400, { message: `Dit bestand wordt nog gebruikt op: ${used.join(', ')}.` });
		await storage.delete(m.bucket, m.storageKey);
		await useDb().delete(media).where(eq(media.id, id));
		await audit(locals.user!.id, 'media.delete', m.filename);
		return { message: 'Verwijderd.' };
	}
};
