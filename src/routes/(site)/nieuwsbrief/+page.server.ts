import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { rateLimit } from '$lib/server/auth';
import { randomToken, uuidv7 } from '$lib/server/crypto';
import { useDb } from '$lib/server/db';
import { subscribers } from '$lib/server/db/schema';
import { nowIso } from '$lib/server/db/store';
import { sendEmail } from '$lib/server/email';
import { fieldErrors, newsletterSchema, v } from '$lib/schemas';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => redirect(303, '/brieven');

// Double opt-in: the address is stored as pending until the link in the e-mail is clicked.
export const actions: Actions = {
	default: async ({ request, url, getClientAddress }) => {
		const form = await request.formData();
		if (form.get('website')) return { message: 'Dank je.' }; // honeypot
		if (!(await rateLimit(`nl:${getClientAddress()}`, 8, 600))) return fail(429, { message: 'Even rustig aan. Probeer het straks opnieuw.' });

		const parsed = v.safeParse(newsletterSchema, { email: String(form.get('email') ?? '') });
		if (!parsed.success) return fail(400, { message: fieldErrors(parsed.issues).email });

		const db = useDb();
		const email = parsed.output.email;
		let [sub] = await db.select().from(subscribers).where(eq(subscribers.email, email)).limit(1);
		if (sub?.status === 'confirmed') return { message: 'Je staat al op de lijst. Tot vrijdag.' };
		if (!sub) {
			sub = { id: uuidv7(), email, status: 'pending', token: randomToken(16), createdAt: nowIso(), confirmedAt: null };
			await db.insert(subscribers).values(sub);
		}
		await sendEmail('newsletter-confirm', email, { confirmUrl: `${url.origin}/nieuwsbrief/bevestig?token=${sub.token}` });
		return { message: 'Bijna klaar. Bevestig je inschrijving via de e-mail die je net kreeg.' };
	}
};
