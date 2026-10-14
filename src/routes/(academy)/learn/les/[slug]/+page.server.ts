import { error } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { lessonNotes, lessonProgress, lessonResources, lessons, modules } from '$lib/server/db/schema';
import { courseLessons, courseOutline, playbackToken, resourceUrl } from '$lib/server/learning';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals, parent }) => {
	const { access } = await parent();
	const db = useDb();
	const [lesson] = await db.select().from(lessons).where(eq(lessons.slug, params.slug)).limit(1);
	if (!lesson) error(404, 'Deze les bestaat niet.');
	// Server-side access rule: free preview lessons are open, everything else needs an active enrolment.
	if (access !== 'active' && !lesson.isPreview) return { locked: true as const, access };

	const userId = locals.user!.id;
	const [all, [mod], siblings, [progress], [note], res, outline] = await Promise.all([
		courseLessons(),
		db.select().from(modules).where(eq(modules.id, lesson.moduleId)),
		db.select({ id: lessons.id }).from(lessons).where(eq(lessons.moduleId, lesson.moduleId)),
		db.select().from(lessonProgress).where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lesson.id))),
		db.select().from(lessonNotes).where(and(eq(lessonNotes.userId, userId), eq(lessonNotes.lessonId, lesson.id))),
		db.select().from(lessonResources).where(eq(lessonResources.lessonId, lesson.id)),
		courseOutline(userId, lesson.id)
	]);
	const i = all.findIndex((l) => l.id === lesson.id);
	const resources = await Promise.all(res.map(async (r) => ({ id: r.id, label: r.label, fileType: r.fileType, sizeKb: r.sizeKb, url: await resourceUrl(r.id) })));
	const pick = (l: (typeof all)[number] | undefined) => (l ? { slug: l.slug, title: l.title } : null);

	return {
		locked: false as const,
		lesson: {
			id: lesson.id,
			slug: lesson.slug,
			title: lesson.title,
			body: lesson.body,
			durationS: lesson.durationS,
			captions: lesson.captions,
			position: lesson.position,
			// Production: Stream iframe URL with this token. Demo: kept to show the contract.
			playback: { videoRef: lesson.videoRef, token: await playbackToken(userId, lesson.videoRef) }
		},
		module: { position: mod.position, title: mod.title, lessonCount: siblings.length },
		progress: { positionS: progress?.positionS ?? 0, completed: !!progress?.completedAt },
		note: { body: note?.body ?? '', updatedAt: note?.updatedAt ?? null },
		resources,
		prev: pick(all[i - 1]),
		next: pick(all[i + 1]),
		outline
	};
};
