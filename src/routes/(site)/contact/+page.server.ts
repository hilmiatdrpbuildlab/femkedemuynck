import { fail } from '@sveltejs/kit';
import { rateLimit } from '$lib/server/auth';
import { uuidv7 } from '$lib/server/crypto';
import { useDb } from '$lib/server/db';
import { contactMessages } from '$lib/server/db/schema';
import { nowIso } from '$lib/server/db/store';
import { sendEmail } from '$lib/server/email';
import { contactSchema, fieldErrors, v } from '$lib/schemas';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, getClientAddress }) => {
		const form = Object.fromEntries(await request.formData()) as Record<string, string>;
		if (form.website) return { sent: true };
		const values = { name: form.name ?? '', email: form.email ?? '', topic: form.topic ?? '', message: form.message ?? '' };
		if (!(await rateLimit(`contact:${getClientAddress()}`, 5, 600))) {
			return fail(429, { values, errors: { _: 'Even rustig aan. Probeer het over enkele minuten opnieuw.' } as Record<string, string> });
		}
		const parsed = v.safeParse(contactSchema, values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.issues) });

		await useDb().insert(contactMessages).values({ id: uuidv7(), ...parsed.output, createdAt: nowIso(), read: false });
		await sendEmail('contact-received', parsed.output.email, { name: parsed.output.name });
		return { sent: true, name: parsed.output.name };
	}
};
