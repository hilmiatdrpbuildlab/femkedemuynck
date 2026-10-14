import { error, json } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { lessons } from '$lib/server/db/schema';
import { saveNote } from '$lib/server/learning';
import type { RequestHandler } from './$types';

// Lesson notes autosave. Private to the student.
export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) error(401, 'Log eerst in.');
	const body = (await request.json().catch(() => ({}))) as { lessonId?: string; body?: string };
	const [lesson] = body.lessonId ? await useDb().select({ id: lessons.id }).from(lessons).where(eq(lessons.id, body.lessonId)).limit(1) : [];
	if (!lesson) error(404, 'Les niet gevonden.');
	await saveNote(locals.user.id, lesson.id, String(body.body ?? ''));
	return json({ ok: true });
};
