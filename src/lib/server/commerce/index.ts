import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import type { Enrolment, EnrolmentStatus, Order, Payment, PricePlan, Product, User } from '$lib/types';
import { formatDate, formatPrice } from '$lib/utils';
import { config } from '../config';
import { useDb, type DB } from '../db';
import { enrolments, invoiceNumberSeq, orderNumberSeq, orders, payments, pricePlans, products, users, webhookEvents } from '../db/schema';
import { audit, nowIso, row } from '../db/store';
import { uuidv7 } from '../crypto';
import { sendEmail, syncContact } from '../email';
import { accessState, nextOrderStatus, vatCents, vatRateFor } from './machine';
import { deliverWebhook, paymentProvider, type WebhookPayload } from './provider';

/* ------------------------------------------------------------------ catalogue */

export async function getProduct(db: DB = useDb()): Promise<Product> {
	const [p] = await db.select().from(products).limit(1);
	return p;
}

export async function getPlans(includeInactive = false, db: DB = useDb()): Promise<PricePlan[]> {
	const all = await db.select().from(pricePlans).orderBy(asc(pricePlans.instalments));
	return all.filter((p) => includeInactive || p.active);
}

export function planLabel(plan: Pick<PricePlan, 'instalments'>): string {
	return plan.instalments === 1 ? 'In één keer' : `In ${plan.instalments} termijnen`;
}

export interface PlanView {
	id: string;
	instalments: number;
	label: string;
	amount: string;
	total: string;
	amountCents: number;
	totalCents: number;
}

export async function planViews(): Promise<PlanView[]> {
	return (await getPlans()).map((p) => ({
		id: p.id,
		instalments: p.instalments,
		label: p.label || planLabel(p),
		amount: formatPrice(p.amountCents),
		total: formatPrice(p.totalCents),
		amountCents: p.amountCents,
		totalCents: p.totalCents
	}));
}

/* ------------------------------------------------------------------ orders */

async function nextval(db: DB, seq: string): Promise<number> {
	const res = (await db.execute(sql.raw(`select nextval('${seq}') as n`))) as unknown as { rows: Array<{ n: string | number }> };
	return Number(res.rows[0].n);
}
async function nextOrderNumber(db: DB) {
	return `FDM-${new Date().getFullYear()}-${await nextval(db, orderNumberSeq.seqName ?? 'order_number_seq')}`;
}
async function nextInvoiceNumber(db: DB) {
	return `F${new Date().getFullYear()}-${String(await nextval(db, invoiceNumberSeq.seqName ?? 'invoice_number_seq')).padStart(4, '0')}`;
}

export async function createOrder(input: { user: User; plan: PricePlan; billingCountry: string; vatNumber: string | null; companyName: string | null }) {
	const db = useDb();
	const product = await getProduct(db);
	const rate = vatRateFor(input.billingCountry, input.vatNumber, product.vatRate);
	const id = uuidv7();
	const order: Order = {
		...row(),
		id,
		number: await nextOrderNumber(db),
		userId: input.user.id,
		pricePlanId: input.plan.id,
		status: 'pending',
		provider: paymentProvider().name,
		providerRef: `ord_${id.slice(-12)}`,
		vatNumber: input.vatNumber,
		companyName: input.companyName,
		billingCountry: input.billingCountry,
		vatRate: rate,
		withdrawalWaiverAt: nowIso(),
		graceUntil: null,
		refundedAt: null
	};
	const schedule: Payment[] = [];
	for (let i = 1; i <= input.plan.instalments; i++) {
		const due = new Date();
		due.setDate(due.getDate() + 30 * (i - 1));
		schedule.push({
			...row(),
			orderId: order.id,
			sequence: i,
			amountCents: input.plan.amountCents,
			vatCents: vatCents(input.plan.amountCents, rate),
			status: 'open',
			providerPaymentId: '',
			dueAt: due.toISOString(),
			paidAt: null,
			invoiceNumber: null,
			attempts: 0
		});
	}
	await db.transaction(async (tx) => {
		await tx.insert(orders).values(order);
		await tx.insert(payments).values(schedule);
	});
	return { order, first: schedule[0] };
}

export async function startCheckout(order: Order, payment: Payment, origin: string) {
	const db = useDb();
	const [plan] = await db.select().from(pricePlans).where(eq(pricePlans.id, order.pricePlanId));
	const product = await getProduct(db);
	const res = await paymentProvider().createPayment({
		paymentId: payment.id,
		amountCents: payment.amountCents + payment.vatCents,
		description: `${product.title} · ${planLabel(plan)} · termijn ${payment.sequence}/${plan.instalments}`,
		returnUrl: `${origin}/checkout/bevestigen?order=${order.id}`
	});
	await db.update(payments).set({ providerPaymentId: res.providerPaymentId, status: 'pending', updatedAt: nowIso() }).where(eq(payments.id, payment.id));
	return res.checkoutUrl;
}

export async function orderPayments(orderId: string, db: DB = useDb()): Promise<Payment[]> {
	return db.select().from(payments).where(eq(payments.orderId, orderId)).orderBy(asc(payments.sequence));
}

export interface OrderView {
	order: Order;
	user: User | undefined;
	plan: PricePlan | undefined;
	payments: Payment[];
	paidCents: number;
	totalCents: number;
	enrolment: Enrolment | undefined;
	access: EnrolmentStatus | 'none';
}

export async function orderView(order: Order, db: DB = useDb()): Promise<OrderView> {
	const [pays, [enrolment], [user], [plan]] = await Promise.all([
		orderPayments(order.id, db),
		db.select().from(enrolments).where(eq(enrolments.orderId, order.id)).limit(1),
		order.userId ? db.select().from(users).where(eq(users.id, order.userId)).limit(1) : Promise.resolve([] as User[]),
		db.select().from(pricePlans).where(eq(pricePlans.id, order.pricePlanId)).limit(1)
	]);
	return {
		order,
		user,
		plan,
		payments: pays,
		paidCents: pays.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amountCents + p.vatCents, 0),
		totalCents: pays.reduce((s, p) => s + p.amountCents + p.vatCents, 0),
		enrolment,
		access: enrolment ? accessState(order.status, enrolment.status, order.graceUntil) : 'none'
	};
}

/** Several orders at once, without N+1 queries. */
export async function orderViews(list: Order[], db: DB = useDb()): Promise<OrderView[]> {
	if (!list.length) return [];
	const ids = list.map((o) => o.id);
	const userIds = list.map((o) => o.userId).filter((x): x is string => !!x);
	const [pays, enrols, us, plans] = await Promise.all([
		db.select().from(payments).where(inArray(payments.orderId, ids)).orderBy(asc(payments.sequence)),
		db.select().from(enrolments).where(inArray(enrolments.orderId, ids)),
		userIds.length ? db.select().from(users).where(inArray(users.id, userIds)) : Promise.resolve([] as User[]),
		db.select().from(pricePlans)
	]);
	return list.map((order) => {
		const p = pays.filter((x) => x.orderId === order.id);
		const enrolment = enrols.find((e) => e.orderId === order.id);
		return {
			order,
			user: us.find((u) => u.id === order.userId),
			plan: plans.find((x) => x.id === order.pricePlanId),
			payments: p,
			paidCents: p.filter((x) => x.status === 'paid').reduce((s, x) => s + x.amountCents + x.vatCents, 0),
			totalCents: p.reduce((s, x) => s + x.amountCents + x.vatCents, 0),
			enrolment,
			access: enrolment ? accessState(order.status, enrolment.status, order.graceUntil) : 'none'
		};
	});
}

/* ------------------------------------------------------------------ webhooks */

/**
 * Process one verified webhook in a transaction. Idempotent: the event is inserted into
 * webhook_events first (unique on provider + event id), so a duplicate or replay changes nothing.
 */
export async function processWebhook(payload: WebhookPayload, origin: string): Promise<{ status: number; result: string }> {
	const db = useDb();
	const provider = paymentProvider().name;
	try {
		return await db.transaction(async (tx) => {
			const inserted = await tx
				.insert(webhookEvents)
				.values({ id: uuidv7(), provider, eventId: payload.id, type: payload.type, payload, createdAt: nowIso() })
				.onConflictDoNothing()
				.returning({ id: webhookEvents.id });
			if (!inserted.length) {
				const [prev] = await tx.select().from(webhookEvents).where(and(eq(webhookEvents.provider, provider), eq(webhookEvents.eventId, payload.id)));
				return { status: 200, result: `duplicate: ${prev?.result ?? ''}` };
			}
			const result = await applyEvent(tx as unknown as DB, payload, origin);
			await tx.update(webhookEvents).set({ processedAt: nowIso(), result }).where(eq(webhookEvents.id, inserted[0].id));
			return { status: 200, result };
		});
	} catch (e) {
		// Record the failure outside the rolled-back transaction, so it shows in the log and can be replayed.
		const result = `error: ${(e as Error).message}`;
		await db
			.insert(webhookEvents)
			.values({ id: uuidv7(), provider, eventId: `${payload.id}:failed:${Date.now()}`, type: payload.type, payload, processedAt: nowIso(), result, createdAt: nowIso() })
			.catch(() => {});
		return { status: 422, result };
	}
}

async function applyEvent(db: DB, payload: WebhookPayload, origin: string): Promise<string> {
	if (payload.type === 'payment.refunded') {
		const [order] = await db.select().from(orders).where(eq(orders.providerRef, payload.orderRef ?? '')).for('update');
		if (!order) throw new Error('unknown order');
		return applyRefund(db, order);
	}

	const [payment] = await db.select().from(payments).where(eq(payments.providerPaymentId, payload.providerPaymentId ?? '')).limit(1);
	if (!payment) throw new Error('unknown payment');
	const [order] = await db.select().from(orders).where(eq(orders.id, payment.orderId)).for('update');
	const [plan] = await db.select().from(pricePlans).where(eq(pricePlans.id, order.pricePlanId));
	const [user] = order.userId ? await db.select().from(users).where(eq(users.id, order.userId)) : [];
	if (!user) throw new Error('order has no customer');
	const product = await getProduct(db);
	const all = await orderPayments(order.id, db);

	if (payload.type === 'payment.paid') {
		if (payment.status === 'paid') return 'ignored: already paid';
		const paidCount = all.filter((p) => p.status === 'paid').length + 1;
		const next = nextOrderStatus(order.status, { type: 'payment.paid', paidCount, instalments: plan.instalments });
		if (!next) throw new Error(`invalid transition from ${order.status}`);

		const invoiceNumber = await nextInvoiceNumber(db);
		const now = nowIso();
		await db.update(payments).set({ status: 'paid', paidAt: now, invoiceNumber, attempts: payment.attempts + 1, updatedAt: now }).where(eq(payments.id, payment.id));
		await db.update(orders).set({ status: next, graceUntil: null, updatedAt: now }).where(eq(orders.id, order.id));

		// Enrolment on first successful payment; unpause on recovery.
		const [enrolment] = await db.select().from(enrolments).where(eq(enrolments.orderId, order.id));
		if (!enrolment) {
			await db.insert(enrolments).values({ ...row(), userId: user.id, courseId: product.courseId, orderId: order.id, status: 'active', grantedAt: now });
		} else if (enrolment.status === 'paused') {
			await db.update(enrolments).set({ status: 'active', updatedAt: now }).where(eq(enrolments.id, enrolment.id));
		}

		const gross = payment.amountCents + payment.vatCents;
		if (paidCount === 1) {
			await sendEmail('order-confirmation', user.email, {
				name: user.name,
				product: product.title,
				orderNumber: order.number,
				plan: planLabel(plan),
				amount: formatPrice(gross, { exact: true }),
				total: formatPrice(all.reduce((s, p) => s + p.amountCents + p.vatCents, 0), { exact: true })
			}, db);
			await sendEmail('welcome', user.email, { name: user.name, email: user.email, loginUrl: `${origin}/learn` }, db);
			await syncContact({ email: user.email, name: user.name, list: 'Studenten', attributes: { PLAN: planLabel(plan), ENROLLED: now.slice(0, 10) } }, db);
		}
		await sendEmail('invoice', user.email, {
			invoiceNumber,
			net: formatPrice(payment.amountCents, { exact: true }),
			vat: formatPrice(payment.vatCents, { exact: true }),
			vatRate: `${Math.round(order.vatRate * 100)}%`,
			gross: formatPrice(gross, { exact: true }),
			invoiceUrl: `${origin}/learn/account/factuur/${payment.id}`
		}, db);
		return `paid: termijn ${payment.sequence}/${plan.instalments}, order ${next}`;
	}

	// payment.failed
	const now = nowIso();
	await db.update(payments).set({ status: 'failed', attempts: payment.attempts + 1, updatedAt: now }).where(eq(payments.id, payment.id));
	const next = nextOrderStatus(order.status, { type: 'payment.failed' });
	if (!next) throw new Error(`invalid transition from ${order.status}`);
	if (order.status === 'pending') {
		await sendEmail('payment-failed', user.email, { name: user.name, product: product.title, retryUrl: `${origin}/checkout?plan=${plan.id}` }, db);
		return 'failed: eerste betaling, geen toegang';
	}
	const grace = order.graceUntil ?? new Date(Date.now() + config.gracePeriodDays * 86400_000).toISOString();
	await db.update(orders).set({ status: next, graceUntil: grace, updatedAt: now }).where(eq(orders.id, order.id));
	await sendEmail('instalment-reminder', user.email, {
		name: user.name,
		sequence: `${payment.sequence}`,
		amount: formatPrice(payment.amountCents + payment.vatCents, { exact: true }),
		graceUntil: formatDate(grace)
	}, db);
	return `failed: termijn ${payment.sequence}, order past_due tot ${grace.slice(0, 10)}`;
}

async function applyRefund(db: DB, order: Order): Promise<string> {
	const next = nextOrderStatus(order.status, { type: 'refund' });
	if (!next) return `ignored: ${order.status}`;
	const pays = await orderPayments(order.id, db);
	const refunded = pays.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amountCents + p.vatCents, 0);
	const now = nowIso();
	// paid → refunded; the remaining schedule is cancelled too
	await db.update(payments).set({ status: 'refunded', updatedAt: now }).where(eq(payments.orderId, order.id));
	await db.update(orders).set({ status: next, refundedAt: now, graceUntil: null, updatedAt: now }).where(eq(orders.id, order.id));
	await db.update(enrolments).set({ status: 'revoked', updatedAt: now }).where(eq(enrolments.orderId, order.id));
	const [user] = order.userId ? await db.select().from(users).where(eq(users.id, order.userId)) : [];
	if (user) await sendEmail('refund', user.email, { name: user.name, orderNumber: order.number, amount: formatPrice(refunded, { exact: true }) }, db);
	return `refunded: ${formatPrice(refunded, { exact: true })}`;
}

/* ------------------------------------------------------------------ admin actions */

export async function getOrder(id: string): Promise<Order | undefined> {
	const [o] = await useDb().select().from(orders).where(eq(orders.id, id)).limit(1);
	return o;
}

/** Simulate the provider charging the next instalment on schedule. */
export async function chargeNextInstalment(orderId: string, outcome: 'paid' | 'failed', fetchFn: typeof fetch) {
	const order = await getOrder(orderId);
	if (!order) throw new Error('Bestelling niet gevonden');
	const next = (await orderPayments(order.id)).find((p) => p.status === 'open' || p.status === 'failed');
	if (!next) return { ok: false, result: 'Er staan geen termijnen meer open.' };
	const { providerPaymentId } = await paymentProvider().chargeScheduled({
		paymentId: next.id,
		amountCents: next.amountCents + next.vatCents,
		description: `Termijn ${next.sequence}`,
		returnUrl: ''
	});
	await useDb().update(payments).set({ providerPaymentId, status: 'pending', updatedAt: nowIso() }).where(eq(payments.id, next.id));
	return deliverWebhook(fetchFn, { type: outcome === 'paid' ? 'payment.paid' : 'payment.failed', providerPaymentId });
}

export async function refundOrder(orderId: string, actorId: string, fetchFn: typeof fetch) {
	const order = await getOrder(orderId);
	if (!order) throw new Error('Bestelling niet gevonden');
	await paymentProvider().refund(order.providerRef);
	await audit(actorId, 'order.refund', order.number);
	return deliverWebhook(fetchFn, { type: 'payment.refunded', orderRef: order.providerRef });
}

export async function expireGrace(orderId: string, actorId: string) {
	const order = await getOrder(orderId);
	if (!order || order.status !== 'past_due') return;
	await useDb().update(orders).set({ graceUntil: new Date(Date.now() - 1000).toISOString(), updatedAt: nowIso() }).where(eq(orders.id, orderId));
	await audit(actorId, 'order.grace_expired', order.number);
}

/* ------------------------------------------------------------------ learner access */

export async function learnerAccess(userId: string, db: DB = useDb()): Promise<{ state: EnrolmentStatus | 'none'; order?: Order; enrolment?: Enrolment }> {
	const rows = await db
		.select({ enrolment: enrolments, order: orders })
		.from(enrolments)
		.innerJoin(orders, eq(orders.id, enrolments.orderId))
		.where(eq(enrolments.userId, userId));
	const rank = { none: 0, revoked: 1, paused: 2, active: 3 } as const;
	let best: { state: EnrolmentStatus | 'none'; order?: Order; enrolment?: Enrolment } = { state: 'none' };
	for (const r of rows) {
		const state = accessState(r.order.status, r.enrolment.status, r.order.graceUntil);
		if (rank[state] > rank[best.state]) best = { state, order: r.order, enrolment: r.enrolment };
	}
	return best;
}

/** Access state for many users at once (CMS lists). */
export async function accessByUser(db: DB = useDb()): Promise<Map<string, EnrolmentStatus | 'none'>> {
	const rows = await db.select({ enrolment: enrolments, order: orders }).from(enrolments).innerJoin(orders, eq(orders.id, enrolments.orderId));
	const rank = { none: 0, revoked: 1, paused: 2, active: 3 } as const;
	const out = new Map<string, EnrolmentStatus | 'none'>();
	for (const r of rows) {
		const s = accessState(r.order.status, r.enrolment.status, r.order.graceUntil);
		if (rank[s] > rank[out.get(r.enrolment.userId) ?? 'none']) out.set(r.enrolment.userId, s);
	}
	return out;
}
