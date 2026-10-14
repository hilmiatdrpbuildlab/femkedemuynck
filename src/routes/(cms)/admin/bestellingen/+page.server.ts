import { desc } from 'drizzle-orm';
import { orderViews } from '$lib/server/commerce';
import { useDb } from '$lib/server/db';
import { orders } from '$lib/server/db/schema';
import { requireAdmin } from '$lib/server/guards';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);
	const views = await orderViews(await useDb().select().from(orders).orderBy(desc(orders.createdAt)));
	return {
		orders: views.map((v) => ({
			id: v.order.id,
			number: v.order.number,
			name: v.user?.name ?? 'Geanonimiseerd',
			email: v.user?.email ?? '',
			plan: v.plan?.label ?? '',
			status: v.order.status,
			access: v.access,
			paidCents: v.paidCents,
			totalCents: v.totalCents,
			createdAt: v.order.createdAt
		}))
	};
};
