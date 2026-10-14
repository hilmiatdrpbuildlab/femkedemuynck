import { fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { uuidv7 } from '$lib/server/crypto';
import { useDb } from '$lib/server/db';
import { pages } from '$lib/server/db/schema';
import { audit, nowIso, row } from '$lib/server/db/store';
import { slugify } from '$lib/utils';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const list = await useDb().select().from(pages).orderBy(desc(pages.updatedAt));
	return {
		pages: list.map((p) => ({
			id: p.id,
			title: p.title,
			slug: p.slug,
			status: p.status,
			updatedAt: p.updatedAt,
			blocks: p.draft.length,
			system: p.system,
			unpublishedChanges: p.status === 'published' && JSON.stringify(p.draft) !== JSON.stringify(p.blocks)
		}))
	};
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const db = useDb();
		const title = String((await request.formData()).get('title') ?? '').trim() || 'Nieuwe pagina';
		let slug = slugify(title) || 'pagina';
		while ((await db.select({ id: pages.id }).from(pages).where(eq(pages.slug, slug)).limit(1)).length) slug += '-2';
		const page = {
			...row(),
			slug,
			title,
			status: 'draft' as const,
			blocks: [],
			draft: [{ id: uuidv7(), type: 'section-header', props: { mark: '§ 01', eyebrow: '', title: `${title}.`, epigraph: '', surface: 'paper' } }],
			seo: { title: `${title} · Femke De Muynck`, description: '' },
			publishedAt: null,
			scheduledAt: null,
			system: false
		};
		await db.insert(pages).values(page);
		await audit(locals.user!.id, 'page.create', title);
		redirect(303, `/admin/paginas/${page.id}`);
	},
	archive: async ({ request, locals }) => {
		const db = useDb();
		const ids = String((await request.formData()).get('ids') ?? '').split(',').filter(Boolean);
		if (!ids.length) return fail(400, { message: 'Niets geselecteerd.' });
		const archived = await db
			.update(pages)
			.set({ status: 'archived', updatedAt: nowIso() })
			.where(and(inArray(pages.id, ids), eq(pages.system, false)))
			.returning({ title: pages.title });
		if (!archived.length) return fail(400, { message: 'Systeempagina’s (home, academy, juridisch) kun je niet archiveren.' });
		for (const p of archived) await audit(locals.user!.id, 'page.archive', p.title);
		return { message: `${archived.length} ${archived.length === 1 ? 'pagina' : 'pagina’s'} gearchiveerd.` };
	}
};
