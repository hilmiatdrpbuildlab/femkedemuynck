import { desc, eq, not } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { contactMessages, contacts, subscribers } from '$lib/server/db/schema';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = useDb();
	const [messages, subs, cons] = await Promise.all([
		db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
		db.select({ id: subscribers.id, email: subscribers.email, status: subscribers.status, createdAt: subscribers.createdAt }).from(subscribers).orderBy(desc(subscribers.createdAt)),
		db.select().from(contacts).orderBy(desc(contacts.updatedAt))
	]);
	return { messages, subscribers: subs, contacts: cons.map((c) => ({ ...c, id: c.email })) };
};

export const actions: Actions = {
	read: async ({ request }) => {
		const id = String((await request.formData()).get('id'));
		await useDb().update(contactMessages).set({ read: not(contactMessages.read) }).where(eq(contactMessages.id, id));
	}
};
