import { desc, eq } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { emailLog } from '$lib/server/db/schema';
import { requireAdmin } from '$lib/server/guards';
import { templates } from '$lib/server/email/templates';
import type { PageServerLoad } from './$types';

// Outbox: every transactional e-mail the app "sent". Production: Brevo, with message ids and delivery status.
export const load: PageServerLoad = async ({ locals, url }) => {
	requireAdmin(locals);
	const db = useDb();
	const list = await db
		.select({ id: emailLog.id, to: emailLog.to, subject: emailLog.subject, template: emailLog.template, status: emailLog.status, messageId: emailLog.messageId, createdAt: emailLog.createdAt })
		.from(emailLog)
		.orderBy(desc(emailLog.createdAt))
		.limit(200);
	const id = url.searchParams.get('id') ?? list[0]?.id;
	const [current] = id ? await db.select().from(emailLog).where(eq(emailLog.id, id)).limit(1) : [];
	return {
		list: list.map((m) => ({ ...m, label: templates[m.template]?.label ?? m.template })),
		current: current ? { id: current.id, html: current.html, subject: current.subject, to: current.to } : null
	};
};
