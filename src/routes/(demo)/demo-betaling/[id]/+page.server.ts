import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { deliverWebhook } from '$lib/server/commerce/provider';
import { useDb } from '$lib/server/db';
import { orders, payments, pricePlans } from '$lib/server/db/schema';
import { formatPrice } from '$lib/utils';
import type { Actions, PageServerLoad } from './$types';

/**
 * Stand-in for the provider's hosted checkout (Mollie / Stripe). Nothing is charged.
 * Paying here makes the "provider" send a signed webhook to /api/webhooks/payments,
 * then returns the browser to the shop, exactly like the real flow.
 */
async function session(providerPaymentId: string) {
	const [r] = await useDb()
		.select({ payment: payments, order: orders, plan: pricePlans })
		.from(payments)
		.innerJoin(orders, eq(orders.id, payments.orderId))
		.innerJoin(pricePlans, eq(pricePlans.id, orders.pricePlanId))
		.where(eq(payments.providerPaymentId, providerPaymentId))
		.limit(1);
	if (!r) error(404, 'Deze betaalsessie bestaat niet (meer).');
	return r;
}

export const load: PageServerLoad = async ({ params }) => {
	const { payment, order, plan } = await session(params.id);
	return {
		id: params.id,
		amount: formatPrice(payment.amountCents + payment.vatCents, { exact: true }),
		description: `The Paid Creator Academy · ${plan.label} · termijn ${payment.sequence}/${plan.instalments}`,
		status: payment.status === 'pending' ? 'open' : payment.status,
		returnPath: `/checkout/bevestigen?order=${order.id}`
	};
};

export const actions: Actions = {
	default: async ({ params, request, fetch }) => {
		const { payment, order } = await session(params.id);
		const outcome = String((await request.formData()).get('outcome'));
		if (payment.status === 'pending') {
			await deliverWebhook(fetch, { type: outcome === 'paid' ? 'payment.paid' : 'payment.failed', providerPaymentId: params.id });
		}
		redirect(303, `/checkout/bevestigen?order=${order.id}`);
	}
};
