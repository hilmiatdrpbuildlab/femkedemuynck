import { error } from '@sveltejs/kit';
import { getOrder, orderView } from '$lib/server/commerce';
import { formatPrice } from '$lib/utils';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals }) => {
	const order = await getOrder(url.searchParams.get('order') ?? '');
	if (!order || !locals.user || order.userId !== locals.user.id) error(404, 'Deze bestelling vinden we niet terug.');
	const view = await orderView(order);
	return {
		orderId: order.id,
		number: order.number,
		planId: order.pricePlanId,
		status: order.status,
		access: view.access,
		firstPayment: view.payments[0]?.status ?? 'open',
		total: formatPrice(view.totalCents, { exact: true }),
		email: locals.user.email
	};
};
