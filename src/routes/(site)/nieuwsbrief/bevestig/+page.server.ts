import { eq } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { subscribers } from '$lib/server/db/schema';
import { nowIso } from '$lib/server/db/store';
import { syncContact } from '$lib/server/email';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const token = url.searchParams.get('token');
	if (!token) return { ok: false };
	const db = useDb();
	const [sub] = await db.select().from(subscribers).where(eq(subscribers.token, token)).limit(1);
	if (!sub) return { ok: false };
	if (sub.status !== 'confirmed') {
		await db.update(subscribers).set({ status: 'confirmed', confirmedAt: nowIso() }).where(eq(subscribers.id, sub.id));
		await syncContact({ email: sub.email, name: '', list: 'Brieven', marketingConsent: true });
	}
	return { ok: true };
};
