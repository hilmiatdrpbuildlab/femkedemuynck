import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { learnerAccess } from '$lib/server/commerce';
import { useDb } from '$lib/server/db';
import { lessons } from '$lib/server/db/schema';
import { courseOutline, moduleJustFinished, saveProgress } from '$lib/server/learning';
import type { RequestHandler } from './$types';

// Upserted from the player: resume position and "mark as done".
export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) error(401, 'Log eerst in.');
	const body = (await request.json().catch(() => ({}))) as { lessonId?: string; positionS?: number; completed?: boolean };
	const [lesson] = body.lessonId ? await useDb().select().from(lessons).where(eq(lessons.id, body.lessonId)).limit(1) : [];
	if (!lesson) error(404, 'Les niet gevonden.');
	const staff = locals.user.role !== 'student';
	if (!staff && !lesson.isPreview && (await learnerAccess(locals.user.id)).state !== 'active') error(403, 'Geen toegang.');

	await saveProgress(locals.user.id, lesson.id, { positionS: body.positionS, completed: body.completed });
	const moduleFinished = body.completed ? await moduleJustFinished(locals.user.id, lesson.id) : null;
	return json({ ok: true, moduleFinished, courseFinished: moduleFinished ? (await courseOutline(locals.user.id)).finished : false });
};
