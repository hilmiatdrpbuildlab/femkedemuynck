import { error, fail, redirect } from '@sveltejs/kit';
import { and, eq, ne } from 'drizzle-orm';
import { excerptFromBlocks, publicImages, sanitizeBlocks, validateBlocks } from '$lib/server/content';
import { uuidv7 } from '$lib/server/crypto';
import { useDb } from '$lib/server/db';
import { posts } from '$lib/server/db/schema';
import { audit, nowIso, row } from '$lib/server/db/store';
import type { Post } from '$lib/types';
import { slugify } from '$lib/utils';
import { plainText } from '$lib/utils/inline';
import type { Actions, PageServerLoad } from './$types';

const blank = (): Omit<Post, 'id' | 'createdAt' | 'updatedAt'> => ({
	kind: 'brief',
	slug: '',
	title: '',
	excerpt: '',
	body: [
		{ id: uuidv7(), type: 'prose', props: { eyebrow: '', title: '', body: 'Begin hier je brief.', dropCap: true, align: 'offset', surface: 'paper' } },
		{ id: uuidv7(), type: 'signature', props: { closing: 'Tot volgende vrijdag,', name: 'Femke' } }
	],
	coverMediaId: null,
	status: 'draft',
	publishedAt: null,
	readingMinutes: 3
});

async function findPost(id: string): Promise<Post | undefined> {
	if (id === 'nieuw') return undefined;
	const [p] = await useDb().select().from(posts).where(eq(posts.id, id)).limit(1);
	return p;
}

export const load: PageServerLoad = async ({ params }) => {
	const post = params.id === 'nieuw' ? { id: 'nieuw', ...blank() } : await findPost(params.id);
	if (!post) error(404, 'Brief niet gevonden.');
	return { post: { ...post }, isNew: params.id === 'nieuw', media: await publicImages() };
};

export const actions: Actions = {
	save: async ({ request, params, locals }) => {
		const f = await request.formData();
		let body;
		try {
			body = sanitizeBlocks(JSON.parse(String(f.get('body') ?? '[]')));
		} catch {
			return fail(400, { message: 'De blokken konden niet gelezen worden.' });
		}
		const title = String(f.get('title') ?? '').trim();
		if (!title) return fail(400, { message: 'Geef je brief een titel.' });
		const kind = f.get('kind') === 'gids' ? 'gids' : 'brief';
		const slug = slugify(String(f.get('slug') ?? '')) || slugify(plainText(title));
		const db = useDb();
		const taken = await db
			.select({ id: posts.id })
			.from(posts)
			.where(and(eq(posts.kind, kind), eq(posts.slug, slug), params.id === 'nieuw' ? undefined : ne(posts.id, params.id)))
			.limit(1);
		if (taken.length) return fail(400, { message: `Het adres ${slug} is al in gebruik.` });
		const status = (String(f.get('intent') ?? 'draft') === 'publish' ? 'published' : String(f.get('status') ?? 'draft')) as Post['status'];
		if (status === 'published') {
			const issues = validateBlocks(body);
			if (issues.length) return fail(400, { message: `Nog niet gepubliceerd: ${issues[0].message}` });
		}
		const fields = {
			kind: kind as Post['kind'],
			slug,
			title,
			body,
			excerpt: String(f.get('excerpt') ?? '').trim() || excerptFromBlocks(body),
			readingMinutes: Math.max(1, Number(f.get('readingMinutes')) || 3),
			coverMediaId: String(f.get('coverMediaId') ?? '') || null,
			status
		};

		const post = await findPost(params.id);
		if (!post) {
			const created = { ...row(), ...fields, publishedAt: status === 'published' ? nowIso() : null };
			await db.insert(posts).values(created);
			await audit(locals.user!.id, 'post.create', plainText(title));
			redirect(303, `/admin/brieven/${created.id}?bewaard=1`);
		}
		const wasPublished = post.status === 'published';
		await db
			.update(posts)
			.set({ ...fields, publishedAt: status === 'published' ? (post.publishedAt ?? nowIso()) : post.publishedAt, updatedAt: nowIso() })
			.where(eq(posts.id, post.id));
		await audit(locals.user!.id, status === 'published' && !wasPublished ? 'post.publish' : 'post.save', plainText(title));
		return { message: status === 'published' ? (wasPublished ? 'Bewaard. De brief staat live.' : 'Gepubliceerd. De brief staat live.') : 'Concept bewaard.' };
	},
	delete: async ({ params, locals }) => {
		const post = await findPost(params.id);
		if (!post) return fail(404, { message: 'Brief niet gevonden.' });
		await useDb().delete(posts).where(eq(posts.id, post.id));
		await audit(locals.user!.id, 'post.delete', plainText(post.title));
		redirect(303, '/admin/brieven');
	}
};
