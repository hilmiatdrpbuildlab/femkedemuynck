import { and, asc, eq } from 'drizzle-orm';
import type { Lesson, LessonProgress } from '$lib/types';
import { config } from './config';
import { signToken } from './crypto';
import { useDb } from './db';
import { lessonNotes, lessonProgress, lessons, modules } from './db/schema';
import { nowIso } from './db/store';
import { signedPath } from './storage';

export type LessonState = 'done' | 'current' | 'upcoming';

export interface OutlineLesson {
	id: string;
	slug: string;
	title: string;
	minutes: number;
	state: LessonState;
	isPreview: boolean;
}
export interface OutlineModule {
	id: string;
	position: number;
	title: string;
	summary: string;
	lessons: OutlineLesson[];
	done: number;
}

/** Modules and lessons in course order. */
export async function courseStructure() {
	const db = useDb();
	const [mods, ls] = await Promise.all([
		db.select().from(modules).orderBy(asc(modules.position)),
		db.select().from(lessons).orderBy(asc(lessons.position))
	]);
	const ordered: Lesson[] = mods.flatMap((m) => ls.filter((l) => l.moduleId === m.id));
	return { modules: mods, lessons: ordered };
}

export async function courseLessons(): Promise<Lesson[]> {
	return (await courseStructure()).lessons;
}

export async function courseOutline(userId: string, currentLessonId?: string) {
	const [{ modules: mods, lessons: ls }, prog] = await Promise.all([
		courseStructure(),
		useDb().select().from(lessonProgress).where(eq(lessonProgress.userId, userId))
	]);
	const progress = new Map<string, LessonProgress>(prog.map((p) => [p.lessonId, p]));
	const firstOpen = ls.find((l) => !progress.get(l.id)?.completedAt);
	const currentId = currentLessonId ?? firstOpen?.id;

	const outline: OutlineModule[] = mods.map((m) => {
		const items = ls
			.filter((l) => l.moduleId === m.id)
			.map<OutlineLesson>((l) => ({
				id: l.id,
				slug: l.slug,
				title: l.title,
				minutes: Math.round(l.durationS / 60),
				isPreview: l.isPreview,
				state: progress.get(l.id)?.completedAt ? 'done' : l.id === currentId ? 'current' : 'upcoming'
			}));
		return { id: m.id, position: m.position, title: m.title, summary: m.summary, lessons: items, done: items.filter((l) => l.state === 'done').length };
	});

	const done = outline.reduce((n, m) => n + m.done, 0);
	const cont = firstOpen ?? ls[ls.length - 1];
	const contModule = mods.find((m) => m.id === cont?.moduleId);
	const contProgress = cont ? progress.get(cont.id) : undefined;

	return {
		modules: outline,
		total: ls.length,
		done,
		finished: ls.length > 0 && done === ls.length,
		currentModule: contModule?.position ?? 1,
		continueWith: cont
			? {
					slug: cont.slug,
					title: cont.title,
					module: contModule?.title ?? '',
					modulePosition: contModule?.position ?? 1,
					positionS: contProgress?.positionS ?? 0,
					durationS: cont.durationS
				}
			: null
	};
}

export async function saveProgress(userId: string, lessonId: string, input: { positionS?: number; completed?: boolean }) {
	const now = nowIso();
	const set: Partial<LessonProgress> = { updatedAt: now };
	if (typeof input.positionS === 'number' && input.positionS >= 0) set.positionS = Math.floor(input.positionS);
	if (input.completed === true) set.completedAt = now;
	if (input.completed === false) set.completedAt = null;
	const db = useDb();
	const [existing] = await db.select().from(lessonProgress).where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));
	if (existing?.completedAt && input.completed === true) delete set.completedAt; // keep the first completion date
	await db
		.insert(lessonProgress)
		.values({ userId, lessonId, positionS: set.positionS ?? 0, completedAt: set.completedAt ?? null, updatedAt: now })
		.onConflictDoUpdate({ target: [lessonProgress.userId, lessonProgress.lessonId], set });
}

/** Did completing this lesson finish its module? Used for the CompletionMoment. */
export async function moduleJustFinished(userId: string, lessonId: string): Promise<number | null> {
	const db = useDb();
	const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId));
	if (!lesson) return null;
	const siblings = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.moduleId, lesson.moduleId));
	const prog = await db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
	const done = siblings.every((s) => prog.some((p) => p.lessonId === s.id && p.completedAt));
	if (!done) return null;
	const [m] = await db.select().from(modules).where(eq(modules.id, lesson.moduleId));
	return m?.position ?? null;
}

export async function saveNote(userId: string, lessonId: string, body: string) {
	const now = nowIso();
	await useDb()
		.insert(lessonNotes)
		.values({ userId, lessonId, body: body.slice(0, 20000), updatedAt: now })
		.onConflictDoUpdate({ target: [lessonNotes.userId, lessonNotes.lessonId], set: { body: body.slice(0, 20000), updatedAt: now } });
}

/** Short-lived, signed URL for private resources. The route then redirects to a presigned object URL. */
export function resourceUrl(resourceId: string): Promise<string> {
	return signedPath(`/learn/bestanden/${resourceId}`, 300);
}

/** Short-lived playback token (production: Cloudflare Stream signed token). */
export function playbackToken(userId: string, videoRef: string) {
	return signToken(config.streamSecret, `${userId}:${videoRef}`, 3600);
}
