import { and, count, desc, eq, gte, inArray, lt, ne } from 'drizzle-orm';
import { accessByUser, orderViews } from '$lib/server/commerce';
import { useDb } from '$lib/server/db';
import { contactMessages, orders, pages, payments, posts, subscribers, users } from '$lib/server/db/schema';
import { formatPrice } from '$lib/utils';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const db = useDb();
	const admin = locals.user!.role === 'admin';
	const now = new Date();
	const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
	const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();

	const [students, access, paidThis, paidPrev, open, [pastDue], [confirmedSubs], [newSubs], recent, messages, [draftPages], [draftPosts]] = await Promise.all([
		db.select({ id: users.id }).from(users).where(eq(users.role, 'student')),
		accessByUser(db),
		db.select({ c: payments.amountCents }).from(payments).where(and(eq(payments.status, 'paid'), gte(payments.paidAt, monthStart))),
		db.select({ c: payments.amountCents }).from(payments).where(and(eq(payments.status, 'paid'), gte(payments.paidAt, prevStart), lt(payments.paidAt, monthStart))),
		db.select({ id: payments.id }).from(payments).where(inArray(payments.status, ['open', 'failed'])),
		db.select({ n: count() }).from(orders).where(eq(orders.status, 'past_due')),
		db.select({ n: count() }).from(subscribers).where(eq(subscribers.status, 'confirmed')),
		db.select({ n: count() }).from(subscribers).where(gte(subscribers.createdAt, monthStart)),
		admin ? db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6) : Promise.resolve([]),
		db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(3),
		db.select({ n: count() }).from(pages).where(ne(pages.status, 'published')),
		db.select({ n: count() }).from(posts).where(eq(posts.status, 'draft'))
	]);
	const sum = (rows: Array<{ c: number }>) => rows.reduce((s, r) => s + r.c, 0);
	const active = students.filter((s) => access.get(s.id) === 'active').length;
	const pd = Number(pastDue.n);

	return {
		admin,
		stats: {
			active: String(active),
			activeNote: `${students.length} studentaccounts in totaal`,
			revenue: formatPrice(sum(paidThis)),
			revenueNote: `vorige maand ${formatPrice(sum(paidPrev))} · excl. btw`,
			open: String(open.length),
			openNote: pd ? `${pd} ${pd === 1 ? 'bestelling' : 'bestellingen'} achterstallig` : 'niets achterstallig',
			subs: String(confirmedSubs.n),
			subsNote: `${newSubs.n} nieuw deze maand`
		},
		recentOrders: (await orderViews(recent)).map((v) => ({
			id: v.order.id,
			number: v.order.number,
			name: v.user?.name ?? '—',
			plan: v.plan?.label ?? '',
			status: v.order.status,
			total: formatPrice(v.totalCents, { exact: true }),
			createdAt: v.order.createdAt
		})),
		messages: messages.map((m) => ({ id: m.id, name: m.name, topic: m.topic, message: m.message, createdAt: m.createdAt, read: m.read })),
		drafts: Number(draftPages.n) + Number(draftPosts.n)
	};
};
