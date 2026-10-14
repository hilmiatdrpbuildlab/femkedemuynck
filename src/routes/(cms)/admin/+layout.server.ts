import { count, eq } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { contactMessages, orders } from '$lib/server/db/schema';
import { requireEditor } from '$lib/server/guards';
import { storageMode } from '$lib/server/storage';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user = requireEditor(locals);
	const db = useDb();
	const [[messages], [pastDue]] = await Promise.all([
		db.select({ n: count() }).from(contactMessages).where(eq(contactMessages.read, false)),
		db.select({ n: count() }).from(orders).where(eq(orders.status, 'past_due'))
	]);
	return { user, counts: { messages: Number(messages.n), pastDue: Number(pastDue.n) }, storageMode };
};
