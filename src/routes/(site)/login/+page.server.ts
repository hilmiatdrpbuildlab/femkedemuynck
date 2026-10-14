import { fail, redirect } from '@sveltejs/kit';
import { authenticate, createSession, rateLimit, safeRedirect } from '$lib/server/auth';
import { DEMO_ACCOUNTS } from '$lib/server/db/seed';
import { fieldErrors, loginSchema, v } from '$lib/schemas';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, safeRedirect(url.searchParams.get('next'), locals.user.role === 'student' ? '/learn' : '/admin'));
	// Demo only: show the seeded accounts so reviewers can try every role.
	return { demoAccounts: DEMO_ACCOUNTS.map(({ role, email, password }) => ({ role, email, password })) };
};

export const actions: Actions = {
	default: async ({ request, cookies, url, getClientAddress }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '');
		if (!(await rateLimit(`login:${getClientAddress()}`, 10, 600)) || !(await rateLimit(`login:${email.toLowerCase()}`, 6, 600))) {
			return fail(429, { email, errors: { _: 'Te veel pogingen. Neem even pauze en probeer het over tien minuten opnieuw.' } as Record<string, string> });
		}
		const parsed = v.safeParse(loginSchema, { email, password: String(form.get('password') ?? '') });
		if (!parsed.success) return fail(400, { email, errors: fieldErrors(parsed.issues) });

		const user = await authenticate(parsed.output.email, parsed.output.password);
		if (!user) return fail(400, { email, errors: { _: 'Dit e-mailadres en wachtwoord passen niet bij elkaar.' } as Record<string, string> });

		await createSession(user.id, cookies, url.protocol === 'https:');
		redirect(303, safeRedirect(url.searchParams.get('next'), user.role === 'student' ? '/learn' : '/admin'));
	}
};
