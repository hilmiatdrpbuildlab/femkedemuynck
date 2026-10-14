import { error, fail } from '@sveltejs/kit';
import { desc, eq, inArray, or, sql } from 'drizzle-orm';
import { chargeNextInstalment, expireGrace, getOrder, orderView, refundOrder } from '$lib/server/commerce';
import { withinRefundWindow } from '$lib/server/commerce/machine';
import { signedWebhook, type WebhookPayload } from '$lib/server/commerce/provider';
import { config } from '$lib/server/config';
import { useDb } from '$lib/server/db';
import { emailLog, webhookEvents } from '$lib/server/db/schema';
import { requireAdmin } from '$lib/server/guards';
import { formatPrice } from '$lib/utils';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	requireAdmin(locals);
	const order = await getOrder(params.id);
	if (!order) error(404, 'Bestelling niet gevonden.');
	const v = await orderView(order);
	const db = useDb();
	const firstPaid = v.payments.find((p) => p.paidAt)?.paidAt ?? null;
	const providerIds = v.payments.map((p) => p.providerPaymentId).filter(Boolean);
	const [events, emails] = await Promise.all([
		db
			.select()
			.from(webhookEvents)
			.where(
				or(
					providerIds.length ? inArray(sql`${webhookEvents.payload}->>'providerPaymentId'`, providerIds) : sql`false`,
					eq(sql`${webhookEvents.payload}->>'orderRef'`, order.providerRef)
				)
			)
			.orderBy(desc(webhookEvents.createdAt)),
		v.user ? db.select().from(emailLog).where(eq(emailLog.to, v.user.email)).orderBy(desc(emailLog.createdAt)).limit(8) : Promise.resolve([])
	]);
	return {
		order,
		user: v.user ? { id: v.user.id, name: v.user.name, email: v.user.email } : null,
		plan: v.plan ? { label: v.plan.label, instalments: v.plan.instalments } : null,
		access: v.access,
		paid: formatPrice(v.paidCents, { exact: true }),
		total: formatPrice(v.totalCents, { exact: true }),
		payments: v.payments.map((p) => ({ ...p, gross: formatPrice(p.amountCents + p.vatCents, { exact: true }) })),
		refundable: ['active', 'paid', 'past_due'].includes(order.status),
		withinWindow: withinRefundWindow(firstPaid, config.refundWindowHours),
		hasOpen: v.payments.some((p) => p.status === 'open' || p.status === 'failed'),
		events: events.map((e) => ({ id: e.id, eventId: e.eventId, type: e.type, result: e.result, createdAt: e.createdAt })),
		emails: emails.map((m) => ({ id: m.id, subject: m.subject, template: m.template, createdAt: m.createdAt }))
	};
};

export const actions: Actions = {
	charge: async ({ request, params, locals, fetch }) => {
		requireAdmin(locals);
		const outcome = (await request.formData()).get('outcome') === 'failed' ? 'failed' : 'paid';
		const r = await chargeNextInstalment(params.id, outcome, fetch);
		if (!r.ok) return fail(400, { message: r.result });
		return { message: `Webhook verwerkt: ${r.result}` };
	},
	expireGrace: async ({ params, locals }) => {
		requireAdmin(locals);
		await expireGrace(params.id, locals.user!.id);
		return { message: 'Respijtperiode beëindigd. De toegang van de student staat nu op pauze.' };
	},
	refund: async ({ params, locals, fetch }) => {
		requireAdmin(locals);
		const r = await refundOrder(params.id, locals.user!.id, fetch);
		if (!r.ok) return fail(400, { message: r.result });
		return { message: `Terugbetaald. ${r.result}` };
	},
	replay: async ({ request, locals, fetch }) => {
		requireAdmin(locals);
		// Security check from the plan: replaying a stored event must change nothing.
		const id = String((await request.formData()).get('event'));
		const [ev] = await useDb().select().from(webhookEvents).where(eq(webhookEvents.id, id)).limit(1);
		if (!ev) return fail(404, { message: 'Event niet gevonden.' });
		const { body, signature } = await signedWebhook(ev.payload as WebhookPayload);
		const res = await fetch('/api/webhooks/payments', { method: 'POST', headers: { 'content-type': 'application/json', 'x-demo-signature': signature }, body });
		const j = (await res.json()) as { result: string };
		return { message: `Replay: ${j.result}` };
	}
};
