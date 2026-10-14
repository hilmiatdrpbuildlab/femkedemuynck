import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { createSession, createUser, findUserByEmail, getUser, rateLimit } from '$lib/server/auth';
import { createOrder, getProduct, learnerAccess, planViews, startCheckout } from '$lib/server/commerce';
import { useDb } from '$lib/server/db';
import { pricePlans } from '$lib/server/db/schema';
import { checkoutSchema, countries, fieldErrors, v } from '$lib/schemas';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals }) => {
	const [plans, product, access] = await Promise.all([
		planViews(),
		getProduct(),
		locals.user ? learnerAccess(locals.user.id).then((a) => a.state) : Promise.resolve('none' as const)
	]);
	const requested = url.searchParams.get('plan');
	return {
		plans,
		selected: plans.find((p) => p.id === requested)?.id ?? plans[0]?.id,
		product: { title: product.title, vatRate: product.vatRate },
		countries,
		alreadyEnrolled: access === 'active' || access === 'paused',
		failed: url.searchParams.get('mislukt') === '1'
	};
};

export const actions: Actions = {
	default: async ({ request, locals, cookies, url, getClientAddress }) => {
		if (!(await rateLimit(`checkout:${getClientAddress()}`, 12, 600))) {
			return fail(429, { values: {}, errors: { _: 'Even rustig aan. Probeer het straks opnieuw.' } as Record<string, string> });
		}
		const f = await request.formData();
		const values = {
			plan: String(f.get('plan') ?? ''),
			name: String(f.get('name') ?? locals.user?.name ?? ''),
			email: String(f.get('email') ?? locals.user?.email ?? ''),
			password: String(f.get('password') ?? ''),
			billingCountry: String(f.get('billingCountry') ?? 'BE'),
			isBusiness: f.get('isBusiness') === 'on',
			companyName: String(f.get('companyName') ?? ''),
			vatNumber: String(f.get('vatNumber') ?? ''),
			terms: f.get('terms') === 'on',
			waiver: f.get('waiver') === 'on'
		};
		const echo = { ...values, password: '' };

		const parsed = v.safeParse(checkoutSchema, values);
		if (!parsed.success) return fail(400, { values: echo, errors: fieldErrors(parsed.issues) });
		const data = parsed.output;

		const [plan] = await useDb().select().from(pricePlans).where(eq(pricePlans.id, data.plan)).limit(1);
		if (!plan || !plan.active) return fail(400, { values: echo, errors: { plan: 'Kies een betaalplan.' } as Record<string, string> });

		// Account: logged in, or create one now (password chosen here, since this demo sends no magic links).
		let user = locals.user ? await getUser(locals.user.id) : undefined;
		if (!user) {
			if (await findUserByEmail(data.email)) {
				return fail(400, {
					values: echo,
					errors: { email: 'Er bestaat al een account met dit e-mailadres. Log eerst in, dan ga je hier verder.' } as Record<string, string>,
					needsLogin: true
				});
			}
			if (!data.password || data.password.length < 8) {
				return fail(400, { values: echo, errors: { password: 'Kies een wachtwoord van minstens 8 tekens.' } as Record<string, string> });
			}
			user = await createUser({ email: data.email, name: data.name, password: data.password });
			await createSession(user.id, cookies, url.protocol === 'https:');
		}

		if ((await learnerAccess(user.id)).state === 'active') redirect(303, '/learn');

		const { order, first } = await createOrder({
			user,
			plan,
			billingCountry: data.billingCountry,
			vatNumber: data.isBusiness && data.vatNumber ? data.vatNumber : null,
			companyName: data.isBusiness ? (data.companyName ?? null) : null
		});
		redirect(303, await startCheckout(order, first, url.origin));
	}
};
