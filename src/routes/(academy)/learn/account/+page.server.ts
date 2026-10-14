import { fail } from '@sveltejs/kit';
import { desc, eq } from 'drizzle-orm';
import { findUserByEmail, getUser } from '$lib/server/auth';
import { orderViews } from '$lib/server/commerce';
import { hashPassword, verifyPassword } from '$lib/server/crypto';
import { useDb } from '$lib/server/db';
import { orders, users } from '$lib/server/db/schema';
import { audit, nowIso } from '$lib/server/db/store';
import { syncContact } from '$lib/server/email';
import { fieldErrors, v } from '$lib/schemas';
import { formatPrice } from '$lib/utils';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const list = await useDb().select().from(orders).where(eq(orders.userId, locals.user!.id)).orderBy(desc(orders.createdAt));
	const views = await orderViews(list);
	return {
		orders: views.map(({ order: o, plan, payments, paidCents, totalCents }) => ({
			id: o.id,
			number: o.number,
			status: o.status,
			createdAt: o.createdAt,
			plan: plan?.label ?? '',
			graceUntil: o.graceUntil,
			paid: formatPrice(paidCents, { exact: true }),
			total: formatPrice(totalCents, { exact: true }),
			payments: payments.map((p) => ({
				id: p.id,
				sequence: p.sequence,
				status: p.status,
				dueAt: p.dueAt,
				paidAt: p.paidAt,
				invoiceNumber: p.invoiceNumber,
				amount: formatPrice(p.amountCents + p.vatCents, { exact: true })
			}))
		}))
	};
};

const profileSchema = v.object({ name: v.pipe(v.string(), v.trim(), v.nonEmpty('Vul je naam in.'), v.maxLength(120)) });
const emailSchema = v.object({
	email: v.pipe(v.string(), v.trim(), v.toLowerCase(), v.email('Dit e-mailadres lijkt niet te kloppen.')),
	password: v.pipe(v.string(), v.nonEmpty('Bevestig met je wachtwoord.'))
});
const passwordSchema = v.object({
	current: v.pipe(v.string(), v.nonEmpty('Vul je huidige wachtwoord in.')),
	next: v.pipe(v.string(), v.minLength(8, 'Kies een wachtwoord van minstens 8 tekens.'))
});

export const actions: Actions = {
	profile: async ({ request, locals }) => {
		const parsed = v.safeParse(profileSchema, Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { form: 'profile', errors: fieldErrors(parsed.issues) });
		await useDb().update(users).set({ name: parsed.output.name, updatedAt: nowIso() }).where(eq(users.id, locals.user!.id));
		return { form: 'profile', ok: 'Je naam is bijgewerkt.' };
	},
	email: async ({ request, locals }) => {
		const parsed = v.safeParse(emailSchema, Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { form: 'email', errors: fieldErrors(parsed.issues) });
		const user = (await getUser(locals.user!.id))!;
		if (!(await verifyPassword(parsed.output.password, user.passwordHash)))
			return fail(400, { form: 'email', errors: { password: 'Dit wachtwoord klopt niet.' } as Record<string, string> });
		const other = await findUserByEmail(parsed.output.email);
		if (other && other.id !== user.id) return fail(400, { form: 'email', errors: { email: 'Dit e-mailadres is al in gebruik.' } as Record<string, string> });
		await useDb().update(users).set({ email: parsed.output.email, updatedAt: nowIso() }).where(eq(users.id, user.id));
		await syncContact({ email: parsed.output.email, name: user.name, list: 'Studenten' });
		await audit(user.id, 'user.email_change', `${user.email} → ${parsed.output.email}`);
		return { form: 'email', ok: 'Je login-e-mailadres is gewijzigd.' };
	},
	password: async ({ request, locals }) => {
		const parsed = v.safeParse(passwordSchema, Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { form: 'password', errors: fieldErrors(parsed.issues) });
		const user = (await getUser(locals.user!.id))!;
		if (!(await verifyPassword(parsed.output.current, user.passwordHash)))
			return fail(400, { form: 'password', errors: { current: 'Dit wachtwoord klopt niet.' } as Record<string, string> });
		await useDb().update(users).set({ passwordHash: await hashPassword(parsed.output.next), updatedAt: nowIso() }).where(eq(users.id, user.id));
		return { form: 'password', ok: 'Je wachtwoord is gewijzigd.' };
	}
};
