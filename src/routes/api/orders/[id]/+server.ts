import { error, json } from '@sveltejs/kit';
import { getOrder, orderView } from '$lib/server/commerce';
import type { RequestHandler } from './$types';

// Polled by the "we're confirming your payment" screen. Owner (or staff) only.
export const GET: RequestHandler = async ({ params, locals }) => {
	const order = await getOrder(params.id);
	if (!order || !locals.user || (order.userId !== locals.user.id && locals.user.role === 'student')) error(404, 'Niet gevonden');
	const view = await orderView(order);
	return json({ status: order.status, access: view.access, firstPayment: view.payments[0]?.status ?? 'open' });
};
