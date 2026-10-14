import { error, fail, redirect } from '@sveltejs/kit';
import { and, eq, ne } from 'drizzle-orm';
import { pageRevisionsFor, publicImages, sanitizeBlocks, saveRevision, validateBlocks } from '$lib/server/content';
import { useDb } from '$lib/server/db';
import { pageRevisions, pages, users } from '$lib/server/db/schema';
import { audit, nowIso } from '$lib/server/db/store';
import type { Page } from '$lib/types';
import { slugify } from '$lib/utils';
import type { Actions, PageServerLoad } from './$types';

const RESERVED = ['admin', 'learn', 'checkout', 'login', 'logout', 'brieven', 'gidsen', 'contact', 'api', 'preview', 'media', 'demo-betaling', 'nieuwsbrief', 'brand'];

async function getPage(id: string): Promise<Page> {
	const [page] = await useDb().select().from(pages).where(eq(pages.id, id)).limit(1);
	if (!page) error(404, 'Pagina niet gevonden.');
	return page;
}

export const load: PageServerLoad = async ({ params }) => {
	const page = await getPage(params.id);
	const [revisions, authors, images] = await Promise.all([
		pageRevisionsFor(page.id),
		useDb().select({ id: users.id, name: users.name }).from(users),
		publicImages()
	]);
	return {
		page: {
			id: page.id,
			title: page.title,
			slug: page.slug,
			status: page.status,
			seo: page.seo,
			draft: page.draft,
			scheduledAt: page.scheduledAt,
			publishedAt: page.publishedAt,
			system: page.system,
			updatedAt: page.updatedAt,
			unpublishedChanges: page.status === 'published' && JSON.stringify(page.draft) !== JSON.stringify(page.blocks)
		},
		issues: validateBlocks(page.draft),
		revisions: revisions.map((r) => ({
			id: r.id,
			note: r.note,
			createdAt: r.createdAt,
			author: authors.find((a) => a.id === r.authorId)?.name ?? 'Onbekend',
			blocks: r.blocks.length
		})),
		media: images
	};
};

/** Read the editor form: title, slug, SEO and the block JSON. */
async function readForm(request: Request, page: Page) {
	const f = await request.formData();
	let blocks;
	try {
		blocks = sanitizeBlocks(JSON.parse(String(f.get('blocks') ?? '[]')));
	} catch {
		return { error: 'De blokken konden niet gelezen worden. Herlaad de pagina en probeer opnieuw.' };
	}
	const title = String(f.get('title') ?? '').trim();
	if (!title) return { error: 'Geef de pagina een titel.' };
	const slug = page.system ? page.slug : slugify(String(f.get('slug') ?? '')) || slugify(title);
	if (!page.system) {
		const taken = await useDb().select({ id: pages.id }).from(pages).where(and(eq(pages.slug, slug), ne(pages.id, page.id))).limit(1);
		if (taken.length) return { error: `Het adres /${slug} is al in gebruik.` };
		if (RESERVED.includes(slug.split('/')[0])) return { error: `Het adres /${slug} is gereserveerd.` };
	}
	return {
		blocks,
		title,
		slug,
		seo: { title: String(f.get('seoTitle') ?? '').trim(), description: String(f.get('seoDescription') ?? '').trim() },
		scheduledAt: String(f.get('scheduledAt') ?? ''),
		note: String(f.get('note') ?? '').trim()
	};
}
type FormData_ = Exclude<Awaited<ReturnType<typeof readForm>>, { error: string }>;

async function apply(page: Page, form: FormData_, actorId: string, note: string, extra: Partial<Page> = {}) {
	await useDb()
		.update(pages)
		.set({ title: form.title, slug: form.slug, seo: form.seo, draft: form.blocks, updatedAt: nowIso(), ...extra })
		.where(eq(pages.id, page.id));
	await saveRevision({ id: page.id, title: form.title, draft: form.blocks }, actorId, form.note || note);
}

export const actions: Actions = {
	save: async ({ request, params, locals }) => {
		const page = await getPage(params.id);
		const form = await readForm(request, page);
		if ('error' in form) return fail(400, { message: form.error });
		await apply(page, form, locals.user!.id, 'Concept bewaard');
		await audit(locals.user!.id, 'page.save', form.title);
		return { message: page.status === 'published' ? 'Bewaard als concept. De live pagina verandert pas bij publiceren.' : 'Concept bewaard.' };
	},
	publish: async ({ request, params, locals }) => {
		const page = await getPage(params.id);
		const form = await readForm(request, page);
		if ('error' in form) return fail(400, { message: form.error });
		const issues = validateBlocks(form.blocks);
		if (issues.length) {
			await apply(page, form, locals.user!.id, 'Concept bewaard');
			return fail(400, { message: `Nog niet gepubliceerd: ${issues[0].message}`, issues });
		}
		await apply(page, form, locals.user!.id, 'Gepubliceerd', { status: 'published', blocks: form.blocks, publishedAt: nowIso(), scheduledAt: null });
		await audit(locals.user!.id, 'page.publish', form.title);
		// Production: purge the edge cache for this URL here.
		return { message: 'Gepubliceerd. De pagina staat live.' };
	},
	schedule: async ({ request, params, locals }) => {
		const page = await getPage(params.id);
		const form = await readForm(request, page);
		if ('error' in form) return fail(400, { message: form.error });
		const when = new Date(form.scheduledAt);
		if (!form.scheduledAt || isNaN(when.getTime()) || when < new Date()) return fail(400, { message: 'Kies een moment in de toekomst.' });
		const issues = validateBlocks(form.blocks);
		if (issues.length) return fail(400, { message: `Nog niet gepland: ${issues[0].message}`, issues });
		// A live page stays live; the scheduled draft replaces it at the chosen moment.
		await apply(page, form, locals.user!.id, `Gepland voor ${when.toLocaleString('nl-BE')}`, {
			status: page.status === 'published' ? 'published' : 'scheduled',
			scheduledAt: when.toISOString()
		});
		await audit(locals.user!.id, 'page.schedule', form.title);
		return { message: `Gepland. De pagina verschijnt op ${when.toLocaleString('nl-BE', { dateStyle: 'long', timeStyle: 'short' })}.` };
	},
	unpublish: async ({ params, locals }) => {
		const page = await getPage(params.id);
		if (page.slug === '') return fail(400, { message: 'De startpagina blijft altijd online.' });
		await useDb().update(pages).set({ status: 'draft', scheduledAt: null, updatedAt: nowIso() }).where(eq(pages.id, page.id));
		await audit(locals.user!.id, 'page.unpublish', page.title);
		return { message: 'Offline gehaald. De pagina is weer een concept.' };
	},
	archive: async ({ params, locals }) => {
		const page = await getPage(params.id);
		if (page.system) return fail(400, { message: 'Systeempagina’s kun je niet archiveren.' });
		await useDb().update(pages).set({ status: 'archived', scheduledAt: null, updatedAt: nowIso() }).where(eq(pages.id, page.id));
		await audit(locals.user!.id, 'page.archive', page.title);
		return { message: 'Gearchiveerd.' };
	},
	restore: async ({ request, params, locals }) => {
		const page = await getPage(params.id);
		const id = String((await request.formData()).get('revision'));
		const [rev] = await useDb().select().from(pageRevisions).where(and(eq(pageRevisions.id, id), eq(pageRevisions.pageId, page.id))).limit(1);
		if (!rev) return fail(404, { message: 'Versie niet gevonden.' });
		await useDb().update(pages).set({ draft: rev.blocks, updatedAt: nowIso() }).where(eq(pages.id, page.id));
		await saveRevision({ id: page.id, title: page.title, draft: rev.blocks }, locals.user!.id, `Hersteld naar versie van ${new Date(rev.createdAt).toLocaleString('nl-BE')}`);
		await audit(locals.user!.id, 'page.restore', page.title);
		return { message: 'Versie teruggezet als concept. Publiceer om ze live te zetten.', restored: true };
	},
	delete: async ({ params, locals }) => {
		const page = await getPage(params.id);
		if (page.system) return fail(400, { message: 'Systeempagina’s kun je niet verwijderen.' });
		await useDb().delete(pages).where(eq(pages.id, page.id));
		await audit(locals.user!.id, 'page.delete', page.title);
		redirect(303, '/admin/paginas');
	}
};
