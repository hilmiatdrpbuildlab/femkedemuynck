import { fail } from '@sveltejs/kit';
import { and, asc, count, eq, inArray, isNotNull, ne } from 'drizzle-orm';
import { useDb, type DB } from '$lib/server/db';
import { courses, lessonProgress, lessonResources, lessons, media, modules } from '$lib/server/db/schema';
import { audit, nowIso, row } from '$lib/server/db/store';
import { slugify } from '$lib/utils';
import type { Actions, PageServerLoad } from './$types';

const text = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

async function course(db: DB) {
	const [c] = await db.select().from(courses).limit(1);
	return c;
}
async function modulesSorted(db: DB) {
	const c = await course(db);
	return db.select().from(modules).where(eq(modules.courseId, c.id)).orderBy(asc(modules.position));
}
async function renumberLessons(db: DB, moduleId: string) {
	const ls = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.moduleId, moduleId)).orderBy(asc(lessons.position));
	for (const [i, l] of ls.entries()) await db.update(lessons).set({ position: i + 1 }).where(eq(lessons.id, l.id));
}
async function renumberModules(db: DB) {
	for (const [i, m] of (await modulesSorted(db)).entries()) await db.update(modules).set({ position: i + 1 }).where(eq(modules.id, m.id));
}

export const load: PageServerLoad = async ({ url }) => {
	const db = useDb();
	const c = await course(db);
	const mods = await modulesSorted(db);
	const [ls, res, done] = await Promise.all([
		db.select().from(lessons).orderBy(asc(lessons.position)),
		db.select({ lessonId: lessonResources.lessonId, n: count() }).from(lessonResources).groupBy(lessonResources.lessonId),
		db.select({ lessonId: lessonProgress.lessonId, n: count() }).from(lessonProgress).where(isNotNull(lessonProgress.completedAt)).groupBy(lessonProgress.lessonId)
	]);
	const lessonId = url.searchParams.get('les');
	const lesson = lessonId ? ls.find((l) => l.id === lessonId) : null;
	const resources = lesson
		? await db
				.select({ id: lessonResources.id, label: lessonResources.label, fileType: lessonResources.fileType, sizeKb: lessonResources.sizeKb, filename: media.filename })
				.from(lessonResources)
				.leftJoin(media, eq(media.id, lessonResources.mediaId))
				.where(eq(lessonResources.lessonId, lesson.id))
		: [];
	return {
		course: { title: c.title, communityUrl: c.communityUrl },
		modules: mods.map((m) => ({
			id: m.id,
			position: m.position,
			title: m.title,
			summary: m.summary,
			lessons: ls
				.filter((l) => l.moduleId === m.id)
				.map((l) => ({
					id: l.id,
					title: l.title,
					minutes: Math.round(l.durationS / 60),
					isPreview: l.isPreview,
					resources: Number(res.find((r) => r.lessonId === l.id)?.n ?? 0),
					students: Number(done.find((r) => r.lessonId === l.id)?.n ?? 0)
				}))
		})),
		lesson: lesson
			? {
					id: lesson.id,
					title: lesson.title,
					slug: lesson.slug,
					videoRef: lesson.videoRef,
					minutes: Math.round(lesson.durationS / 60),
					isPreview: lesson.isPreview,
					body: lesson.body,
					resources
				}
			: null
	};
};

export const actions: Actions = {
	addModule: async ({ locals }) => {
		const db = useDb();
		const c = await course(db);
		const mods = await modulesSorted(db);
		await db.insert(modules).values({ ...row(), courseId: c.id, position: mods.length + 1, title: 'Nieuwe module', summary: '' });
		await audit(locals.user!.id, 'course.module_add', 'Nieuwe module');
		return { message: 'Module toegevoegd.' };
	},
	updateModule: async ({ request, locals }) => {
		const f = await request.formData();
		if (!text(f, 'title')) return fail(400, { message: 'Een module heeft een titel nodig.' });
		const done = await useDb()
			.update(modules)
			.set({ title: text(f, 'title'), summary: text(f, 'summary'), updatedAt: nowIso() })
			.where(eq(modules.id, text(f, 'id')))
			.returning({ id: modules.id });
		if (!done.length) return fail(404, { message: 'Module niet gevonden.' });
		await audit(locals.user!.id, 'course.module_update', text(f, 'title'));
		return { message: 'Module bewaard.' };
	},
	moveModule: async ({ request }) => {
		const db = useDb();
		const f = await request.formData();
		const mods = await modulesSorted(db);
		const i = mods.findIndex((x) => x.id === text(f, 'id'));
		const j = i + (text(f, 'dir') === 'up' ? -1 : 1);
		if (i < 0 || j < 0 || j >= mods.length) return;
		await db.transaction(async (tx) => {
			await tx.update(modules).set({ position: mods[j].position }).where(eq(modules.id, mods[i].id));
			await tx.update(modules).set({ position: mods[i].position }).where(eq(modules.id, mods[j].id));
		});
	},
	deleteModule: async ({ request, locals }) => {
		const db = useDb();
		const id = text(await request.formData(), 'id');
		const [{ n }] = await db.select({ n: count() }).from(lessons).where(eq(lessons.moduleId, id));
		if (Number(n)) return fail(400, { message: 'Verplaats of verwijder eerst de lessen in deze module.' });
		const [m] = await db.delete(modules).where(eq(modules.id, id)).returning({ title: modules.title });
		await renumberModules(db);
		await audit(locals.user!.id, 'course.module_delete', m?.title ?? id);
		return { message: 'Module verwijderd.' };
	},
	addLesson: async ({ request, locals }) => {
		const db = useDb();
		const moduleId = text(await request.formData(), 'moduleId');
		const [mod] = await db.select().from(modules).where(eq(modules.id, moduleId)).limit(1);
		if (!mod) return fail(404, { message: 'Module niet gevonden.' });
		const [{ n }] = await db.select({ n: count() }).from(lessons).where(eq(lessons.moduleId, moduleId));
		let slug = 'nieuwe-les';
		for (let k = 2; (await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.slug, slug)).limit(1)).length; k++) slug = `nieuwe-les-${k}`;
		const l = { ...row(), moduleId, position: Number(n) + 1, slug, title: 'Nieuwe les', videoRef: '', durationS: 600, body: '', captions: [], isPreview: false };
		await db.insert(lessons).values(l);
		await audit(locals.user!.id, 'course.lesson_add', l.title);
		return { message: 'Les toegevoegd.', openLesson: l.id };
	},
	reorderLessons: async ({ request }) => {
		const db = useDb();
		const f = await request.formData();
		const moduleId = text(f, 'moduleId');
		const ids = text(f, 'ids').split(',').filter(Boolean);
		// Lessons can be dropped into another module too.
		const before = ids.length ? await db.select({ id: lessons.id, moduleId: lessons.moduleId }).from(lessons).where(inArray(lessons.id, ids)) : [];
		await db.transaction(async (tx) => {
			for (const [i, id] of ids.entries()) await tx.update(lessons).set({ moduleId, position: i + 1, updatedAt: nowIso() }).where(eq(lessons.id, id));
		});
		for (const old of new Set(before.map((b) => b.moduleId).filter((m) => m !== moduleId))) await renumberLessons(db, old);
		return { message: 'Volgorde bewaard.' };
	},
	updateLesson: async ({ request, locals }) => {
		const db = useDb();
		const f = await request.formData();
		const id = text(f, 'id');
		const title = text(f, 'title');
		if (!title) return fail(400, { message: 'Een les heeft een titel nodig.' });
		const minutes = Number(f.get('minutes'));
		if (!minutes || minutes < 1 || minutes > 240) return fail(400, { message: 'Geef een duur tussen 1 en 240 minuten.' });
		let slug = slugify(text(f, 'slug') || title);
		if ((await db.select({ id: lessons.id }).from(lessons).where(and(eq(lessons.slug, slug), ne(lessons.id, id))).limit(1)).length) slug = `${slug}-${id.slice(-4)}`;
		const done = await db
			.update(lessons)
			.set({ title, slug, videoRef: text(f, 'videoRef'), durationS: Math.round(minutes * 60), isPreview: f.get('isPreview') === 'on', body: text(f, 'body'), updatedAt: nowIso() })
			.where(eq(lessons.id, id))
			.returning({ id: lessons.id });
		if (!done.length) return fail(404, { message: 'Les niet gevonden.' });
		await audit(locals.user!.id, 'course.lesson_update', title);
		return { message: 'Les bewaard.' };
	},
	deleteLesson: async ({ request, locals }) => {
		const db = useDb();
		const id = text(await request.formData(), 'id');
		const [l] = await db.delete(lessons).where(eq(lessons.id, id)).returning();
		if (!l) return fail(404, { message: 'Les niet gevonden.' });
		await renumberLessons(db, l.moduleId);
		await audit(locals.user!.id, 'course.lesson_delete', l.title);
		return { message: 'Les verwijderd.', closeLesson: true };
	},
	/** The file itself was uploaded to the private bucket first (presigned PUT); here we attach it. */
	addResource: async ({ request }) => {
		const db = useDb();
		const f = await request.formData();
		const label = text(f, 'label');
		if (!label) return fail(400, { message: 'Geef het werkblad een naam.' });
		const mediaId = text(f, 'mediaId') || null;
		const [m] = mediaId ? await db.select().from(media).where(eq(media.id, mediaId)).limit(1) : [];
		const ext = m?.filename.split('.').pop()?.toUpperCase();
		const fileType = (['PDF', 'DOCX', 'XLSX'].includes(ext ?? '') ? ext : text(f, 'fileType') || 'PDF') as 'PDF' | 'DOCX' | 'XLSX';
		await db.insert(lessonResources).values({
			...row(),
			lessonId: text(f, 'lessonId'),
			mediaId: m?.id ?? null,
			label,
			fileType,
			sizeKb: m ? Math.max(1, Math.round(m.size / 1000)) : 0,
			content: m ? '' : `${label}\n\nNog geen bestand opgeladen.\n`
		});
		return { message: 'Werkblad toegevoegd.' };
	},
	removeResource: async ({ request }) => {
		await useDb().delete(lessonResources).where(eq(lessonResources.id, text(await request.formData(), 'id')));
		return { message: 'Werkblad verwijderd.' };
	}
};
