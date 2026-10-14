import { and, eq, isNotNull } from 'drizzle-orm';
import { formatDate, formatPrice } from '$lib/utils';
import { getProduct } from './commerce';
import { useDb } from './db';
import { orders, payments, pricePlans, users } from './db/schema';

/** Numbered, VAT-correct invoice data for one paid instalment. (Accountant to review before launch.) */
export async function invoiceData(paymentId: string) {
	const db = useDb();
	const [r] = await db
		.select({ payment: payments, order: orders, plan: pricePlans, user: users })
		.from(payments)
		.innerJoin(orders, eq(orders.id, payments.orderId))
		.innerJoin(pricePlans, eq(pricePlans.id, orders.pricePlanId))
		.leftJoin(users, eq(users.id, orders.userId))
		.where(and(eq(payments.id, paymentId), isNotNull(payments.invoiceNumber)))
		.limit(1);
	if (!r) return null;
	const { payment, order, plan, user } = r;
	return {
		userId: user?.id ?? null,
		number: payment.invoiceNumber!,
		date: formatDate(payment.paidAt),
		orderNumber: order.number,
		refunded: payment.status === 'refunded',
		buyer: {
			name: order.companyName || user?.name || 'Geanonimiseerde klant',
			attention: order.companyName ? (user?.name ?? null) : null,
			email: user?.email ?? '',
			country: order.billingCountry,
			vatNumber: order.vatNumber
		},
		line: `${(await getProduct(db)).title} · ${plan.label} · termijn ${payment.sequence} van ${plan.instalments}`,
		net: formatPrice(payment.amountCents, { exact: true }),
		vatLabel: order.vatRate > 0 ? `Btw ${Math.round(order.vatRate * 100)}%` : 'Btw verlegd',
		vat: formatPrice(payment.vatCents, { exact: true }),
		gross: formatPrice(payment.amountCents + payment.vatCents, { exact: true }),
		reverseCharge: order.vatRate === 0
	};
}
export type InvoiceData = NonNullable<Awaited<ReturnType<typeof invoiceData>>>;
