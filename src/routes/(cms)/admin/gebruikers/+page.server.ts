import { fail } from '@sveltejs/kit';
import { asc, count, desc, eq, isNotNull, max } from 'drizzle-orm';
import { getUser } from '$lib/server/auth';
import { accessByUser, learnerAccess, orderViews } from '$lib/server/commerce';
import { useDb } from '$lib/server/db';
import { contacts, enrolments, lessonNotes, lessonProgress, lessons, orders, users } from '$lib/server/db/schema';
import { audit, nowIso } from '$lib/server/db/store';
import { requireAdmin } from '$lib/server/guards';
import { courseOutline } from '$lib/server/learning';
import type { Role } from '$lib/types';
import { formatPrice } from '$lib/utils';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	requireAdmin(locals);
	const db = useDb();
	const [list, access, [{ total }], doneRows, lastRows] = await Promise.all([
		db.select().from(users).orderBy(asc(users.name)),
		accessByUser(db),
		db.select({ total: count() }).from(lessons),
		db.select({ userId: lessonProgress.userId, n: count() }).from(lessonProgress).where(isNotNull(lessonProgress.completedAt)).groupBy(lessonProgress.userId),
		db.select({ userId: lessonProgress.userId, last: max(lessonProgress.updatedAt) }).from(lessonProgress).groupBy(lessonProgress.userId)
	]);
	const lessonCount = Number(total);
	const rows = list.map((u) => ({
		id: u.id,
		name: u.name,
		email: u.email,
		role: u.role,
		access: u.role === 'student' ? (access.get(u.id) ?? 'none') : 'active',
		progress: lessonCount ? Math.round((Number(doneRows.find((d) => d.userId === u.id)?.n ?? 0) / lessonCount) * 100) : 0,
		lastSeen: lastRows.find((l) => l.userId === u.id)?.last ? new Date(String(lastRows.find((l) => l.userId === u.id)!.last)).toISOString() : null,
		createdAt: u.createdAt
	}));

	const id = url.searchParams.get('user');
	const u = id ? await getUser(id) : undefined;
	let detail = null;
	if (u) {
		const [enrols, userOrders, notes, outline, acc] = await Promise.all([
			db.select().from(enrolments).where(eq(enrolments.userId, u.id)),
			db.select().from(orders).where(eq(orders.userId, u.id)).orderBy(desc(orders.createdAt)),
			db.select({ body: lessonNotes.body, updatedAt: lessonNotes.updatedAt, lesson: lessons.title }).from(lessonNotes).innerJoin(lessons, eq(lessons.id, lessonNotes.lessonId)).where(eq(lessonNotes.userId, u.id)),
			courseOutline(u.id),
			learnerAccess(u.id)
		]);
		detail = {
			id: u.id,
			name: u.name,
			email: u.email,
			role: u.role,
			createdAt: u.createdAt,
			outline,
			enrolments: enrols.map((e) => ({ id: e.id, status: e.status, grantedAt: e.grantedAt, access: acc.state })),
			orders: (await orderViews(userOrders)).map((v) => ({
				id: v.order.id,
				number: v.order.number,
				status: v.order.status,
				plan: v.plan?.label ?? '',
				paid: formatPrice(v.paidCents, { exact: true }),
				total: formatPrice(v.totalCents, { exact: true }),
				payments: v.payments.map((p) => ({ id: p.id, sequence: p.sequence, status: p.status, gross: formatPrice(p.amountCents + p.vatCents, { exact: true }), paidAt: p.paidAt }))
			})),
			notes
		};
	}
	return { users: rows, detail, me: locals.user!.id };
};

export const actions: Actions = {
	role: async ({ request, locals }) => {
		requireAdmin(locals);
		const f = await request.formData();
		const user = await getUser(String(f.get('id')));
		const role = String(f.get('role')) as Role;
		if (!user || !['admin', 'editor', 'student'].includes(role)) return fail(400, { message: 'Ongeldige rol.' });
		if (user.id === locals.user!.id && role !== 'admin') return fail(400, { message: 'Je kan je eigen beheerdersrol niet afnemen.' });
		await useDb().update(users).set({ role, updatedAt: nowIso() }).where(eq(users.id, user.id));
		await audit(locals.user!.id, 'user.role', `${user.email} → ${role}`);
		return { message: `${user.name} is nu ${role === 'admin' ? 'beheerder' : role === 'editor' ? 'redacteur' : 'student'}.` };
	},
	delete: async ({ request, locals }) => {
		requireAdmin(locals);
		const id = String((await request.formData()).get('id'));
		if (id === locals.user!.id) return fail(400, { message: 'Je kan je eigen account niet verwijderen.' });
		const user = await getUser(id);
		if (!user) return fail(404, { message: 'Gebruiker niet gevonden.' });
		// GDPR erasure: account, sessions, progress, notes and enrolments go (cascade);
		// orders stay for accounting with user_id set to null.
		const db = useDb();
		await db.transaction(async (tx) => {
			await tx.delete(users).where(eq(users.id, id));
			await tx.delete(contacts).where(eq(contacts.email, user.email));
		});
		await audit(locals.user!.id, 'user.delete', user.email);
		return { message: `${user.name} is verwijderd. Bestellingen blijven geanonimiseerd bewaard voor de boekhouding.`, closed: true };
	}
};
