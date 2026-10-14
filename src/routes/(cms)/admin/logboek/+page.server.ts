import { desc } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { auditLog, users, webhookEvents } from '$lib/server/db/schema';
import { requireAdmin } from '$lib/server/guards';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);
	const db = useDb();
	const [audit, hooks, people] = await Promise.all([
		db.select().from(auditLog).orderBy(desc(auditLog.createdAt)).limit(200),
		db.select().from(webhookEvents).orderBy(desc(webhookEvents.createdAt)).limit(100),
		db.select({ id: users.id, name: users.name }).from(users)
	]);
	const name = (id: string | null) => (id ? (people.find((u) => u.id === id)?.name ?? 'Verwijderde gebruiker') : 'Systeem');
	return {
		audit: audit.map((a) => ({ ...a, actor: name(a.actorId) })),
		webhooks: hooks.map((e) => ({ id: e.id, eventId: e.eventId, type: e.type, result: e.result, createdAt: e.createdAt, processedAt: e.processedAt }))
	};
};
