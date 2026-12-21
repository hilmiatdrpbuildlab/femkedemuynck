/**
 * Seeds an empty database with the demo content: course, pages, letters, demo accounts and
 * orders in every state. Runs once (inside a transaction) when the `users` table is empty.
 */
import { count, sql } from 'drizzle-orm';
import type { Contact, Lesson, LessonProgress, LessonResource, Order, OrderStatus, Payment, PaymentStatus, PricePlan, User } from '$lib/types';
import { slugify } from '$lib/utils';
import { hashPassword, randomToken, uuidv7 } from '../crypto';
import { templates } from '../email/templates';
import type { DB } from './index';
import * as t from './schema';
import { courseModules } from './seed-course';
import { creatorPages } from './seed-creator';
import { seedPages, seedPosts } from './seed-pages';

export const DEMO_ACCOUNTS = [
	{ role: 'admin', email: 'femke@maisonbordeaux.be', password: 'femke-demo', name: 'Femke De Muynck' },
	{ role: 'editor', email: 'redactie@maisonbordeaux.be', password: 'redactie-demo', name: 'Redactie Maison Bordeaux' },
	{ role: 'student', email: 'student@demo.be', password: 'student-demo', name: 'Lotte Peeters' }
] as const;

const daysAgo = (n: number, hour = 10) => {
	const d = new Date();
	d.setDate(d.getDate() - n);
	d.setHours(hour, 12, 0, 0);
	return d.toISOString();
};

const g = globalThis as typeof globalThis & { __fdmSeedChecked?: Promise<void> };

/** Seed once per process; cheap no-op afterwards. */
export function seedIfEmpty(db: DB): Promise<void> {
	return (g.__fdmSeedChecked ??= (async () => {
		const [{ n }] = await db.select({ n: count() }).from(t.users);
		if (Number(n) > 0) return;
		console.info('[fdm] Empty database: seeding demo content…');
		await seed(db);
	})().catch((e) => {
		g.__fdmSeedChecked = undefined; // retry on the next request
		throw e;
	}));
}

async function seed(db: DB) {
	const base = (n: number) => {
		const ts = daysAgo(n);
		return { id: uuidv7(), createdAt: ts, updatedAt: ts };
	};

	/* ---------- users ---------- */
	const studentHash = await hashPassword('student-demo');
	const users: User[] = [];
	for (const a of DEMO_ACCOUNTS) {
		users.push({ ...base(120), email: a.email, name: a.name, role: a.role, locale: 'nl-BE', passwordHash: a.role === 'student' ? studentHash : await hashPassword(a.password) });
	}
	for (const [i, name] of ['Sara Janssens', 'Jonas Maes', 'Elise Claes', 'Noor Willems', 'Lien De Smet', 'Ruben Goossens', 'Hanne Wouters'].entries()) {
		users.push({ ...base(60 - i * 6), email: `${slugify(name).replace('-', '.')}@demo.be`, name, role: 'student', locale: 'nl-BE', passwordHash: studentHash });
	}
	const byName = (n: string) => users.find((u) => u.name === n)!;

	/* ---------- course ---------- */
	const course = { ...base(200), slug: 'the-paid-creator-academy', title: 'The Paid Creator Academy', status: 'published' as const, communityUrl: 'https://community.example.com/paid-creators' };
	const mods: Array<typeof t.modules.$inferInsert> = [];
	const allLessons: Lesson[] = [];
	const resources: LessonResource[] = [];
	courseModules.forEach((m, mi) => {
		const mod = { ...base(200), courseId: course.id, position: mi + 1, title: m.title, summary: m.summary };
		mods.push(mod);
		m.lessons.forEach((l, li) => {
			const lesson: Lesson = {
				...base(200),
				moduleId: mod.id,
				position: li + 1,
				slug: slugify(l.title),
				title: l.title,
				videoRef: `demo-${mi + 1}-${li + 1}`,
				durationS: l.minutes * 60,
				body: l.body,
				captions: captionsFor(l.title, l.body),
				isPreview: !!l.preview
			};
			allLessons.push(lesson);
			for (const r of l.resources ?? []) {
				resources.push({
					...base(200),
					lessonId: lesson.id,
					mediaId: null,
					label: r.label,
					fileType: r.fileType,
					sizeKb: r.sizeKb,
					content: `${r.label}\nThe Paid Creator Academy · Femke De Muynck\n\nDit is een demobestand. Upload het echte werkblad in de cursusbouwer; het komt dan in de private bucket.\n`
				});
			}
		});
	});

	/* ---------- product & plans: €997, 2 × €525, 3 × €360 (excl. btw) ---------- */
	const product = { ...base(200), slug: 'the-paid-creator-academy', title: 'The Paid Creator Academy', courseId: course.id, vatRate: 0.21, currency: 'EUR' as const };
	const plans: PricePlan[] = [
		{ ...base(200), productId: product.id, instalments: 1, amountCents: 99700, totalCents: 99700, label: 'In één keer', active: true },
		{ ...base(200), productId: product.id, instalments: 2, amountCents: 52500, totalCents: 105000, label: 'In 2 termijnen', active: true },
		{ ...base(200), productId: product.id, instalments: 3, amountCents: 36000, totalCents: 108000, label: 'In 3 termijnen', active: true }
	];

	/* ---------- pages & posts ---------- */
	const admin = users[0];
	const pageRows = [...seedPages(), ...creatorPages()].map((p) => ({
		...base(90),
		slug: p.slug,
		title: p.title,
		status: 'published' as const,
		blocks: p.blocks,
		draft: structuredClone(p.blocks),
		seo: p.seo,
		publishedAt: daysAgo(90),
		scheduledAt: null,
		system: !!p.system
	}));
	const revisionRows = pageRows.map((p) => ({ id: uuidv7(), pageId: p.id, title: p.title, blocks: p.blocks, authorId: admin.id, note: 'Eerste versie', createdAt: daysAgo(90) }));
	const postRows: Array<typeof t.posts.$inferInsert> = seedPosts().map((p) => ({
		...base(p.daysAgo),
		kind: p.kind,
		slug: p.slug,
		title: p.title,
		excerpt: p.excerpt,
		body: p.body,
		coverMediaId: null,
		status: 'published',
		publishedAt: daysAgo(p.daysAgo),
		readingMinutes: p.minutes
	}));
	postRows.push({
		...base(1),
		kind: 'brief',
		slug: 'over-pauzes',
		title: 'Over *pauzes*.',
		excerpt: 'Een brief in wording.',
		body: [{ id: uuidv7(), type: 'prose', props: { eyebrow: '', title: '', body: 'Een brief in wording.', dropCap: false, align: 'offset', surface: 'paper' } }],
		coverMediaId: null,
		status: 'draft',
		publishedAt: null,
		readingMinutes: 2
	});

	/* ---------- orders in every state ---------- */
	const orders: Order[] = [];
	const payments: Payment[] = [];
	const enrolments: Array<typeof t.enrolments.$inferInsert> = [];
	const contacts: Contact[] = [];
	let orderNo = 1000;
	let invoiceNo = 0;
	const makeOrder = (user: User, plan: PricePlan, startedDaysAgo: number, status: OrderStatus, paid: PaymentStatus[], opts: { grace?: number } = {}) => {
		const order: Order = {
			...base(startedDaysAgo),
			number: `FDM-${new Date().getFullYear()}-${++orderNo}`,
			userId: user.id,
			pricePlanId: plan.id,
			status,
			provider: 'demo-pay',
			providerRef: `ord_${randomToken(6)}`,
			vatNumber: null,
			companyName: null,
			billingCountry: 'BE',
			vatRate: 0.21,
			withdrawalWaiverAt: daysAgo(startedDaysAgo),
			graceUntil: opts.grace !== undefined ? daysAgo(-opts.grace) : null,
			refundedAt: status === 'refunded' ? daysAgo(startedDaysAgo - 1) : null
		};
		orders.push(order);
		for (let i = 0; i < plan.instalments; i++) {
			const st = paid[i] ?? 'open';
			const at = daysAgo(startedDaysAgo - 30 * i);
			payments.push({
				...base(startedDaysAgo),
				orderId: order.id,
				sequence: i + 1,
				amountCents: plan.amountCents,
				vatCents: Math.round(plan.amountCents * 0.21),
				status: st,
				providerPaymentId: st === 'open' ? '' : `tr_${randomToken(9)}`,
				dueAt: at,
				paidAt: st === 'paid' || st === 'refunded' ? at : null,
				invoiceNumber: st === 'paid' || st === 'refunded' ? `F${new Date().getFullYear()}-${String(++invoiceNo).padStart(4, '0')}` : null,
				attempts: st === 'open' ? 0 : 1
			});
		}
		if (['active', 'paid', 'past_due', 'refunded'].includes(status)) {
			enrolments.push({ ...base(startedDaysAgo), userId: user.id, courseId: course.id, orderId: order.id, status: status === 'refunded' ? 'revoked' : 'active', grantedAt: daysAgo(startedDaysAgo) });
			if (status !== 'refunded')
				contacts.push({ email: user.email, name: user.name, lists: ['Studenten'], attributes: { PLAN: plan.label, ENROLLED: daysAgo(startedDaysAgo).slice(0, 10) }, marketingConsent: false, updatedAt: daysAgo(startedDaysAgo) });
		}
	};
	const [one, two, three] = plans;
	makeOrder(byName('Lotte Peeters'), three, 12, 'active', ['paid']);
	makeOrder(byName('Sara Janssens'), one, 40, 'paid', ['paid']);
	makeOrder(byName('Jonas Maes'), two, 55, 'paid', ['paid', 'paid']);
	makeOrder(byName('Elise Claes'), three, 64, 'past_due', ['paid', 'paid', 'failed'], { grace: 4 });
	makeOrder(byName('Noor Willems'), one, 9, 'refunded', ['refunded']);
	makeOrder(byName('Lien De Smet'), two, 20, 'active', ['paid']);
	makeOrder(byName('Ruben Goossens'), one, 2, 'pending', ['failed']);
	makeOrder(byName('Hanne Wouters'), one, 1, 'paid', ['paid']);

	/* ---------- learning progress ---------- */
	const progress: LessonProgress[] = [];
	const addProgress = (user: User, completeCount: number, current?: { index: number; at: number }) => {
		allLessons.slice(0, completeCount).forEach((l, i) => {
			const at = daysAgo(10 - Math.min(i, 9));
			progress.push({ userId: user.id, lessonId: l.id, positionS: l.durationS, completedAt: at, updatedAt: at });
		});
		if (current) progress.push({ userId: user.id, lessonId: allLessons[current.index].id, positionS: current.at, completedAt: null, updatedAt: daysAgo(0, 8) });
	};
	addProgress(byName('Lotte Peeters'), 7, { index: 7, at: 252 });
	addProgress(byName('Sara Janssens'), 19);
	addProgress(byName('Jonas Maes'), 35);
	addProgress(byName('Elise Claes'), 12);
	addProgress(byName('Lien De Smet'), 3);

	const welcome = templates.welcome.render({ name: 'Lotte Peeters', email: 'student@demo.be', loginUrl: '/learn' });

	await db.transaction(async (tx) => {
		await tx.insert(t.users).values(users);
		await tx.insert(t.courses).values(course);
		await tx.insert(t.modules).values(mods);
		await tx.insert(t.lessons).values(allLessons);
		await tx.insert(t.lessonResources).values(resources);
		await tx.insert(t.products).values(product);
		await tx.insert(t.pricePlans).values(plans);
		await tx.insert(t.pages).values(pageRows);
		await tx.insert(t.pageRevisions).values(revisionRows);
		await tx.insert(t.posts).values(postRows);
		await tx.insert(t.orders).values(orders);
		await tx.insert(t.payments).values(payments);
		await tx.insert(t.enrolments).values(enrolments);
		await tx.insert(t.contacts).values(contacts);
		await tx.insert(t.lessonProgress).values(progress);
		await tx.insert(t.lessonNotes).values({
			userId: byName('Lotte Peeters').id,
			lessonId: allLessons[5].id,
			body: 'Niche: rustige lifestyle + koffie. Merken: lokale branders, keramiek, linnen.\nEén zin: ik maak warme, trage video’s voor merken die rust verkopen.',
			updatedAt: daysAgo(3)
		});
		await tx.insert(t.subscribers).values([
			{ id: uuidv7(), email: 'lezer@demo.be', status: 'confirmed', token: randomToken(16), createdAt: daysAgo(30), confirmedAt: daysAgo(30) },
			{ id: uuidv7(), email: 'nieuw@demo.be', status: 'pending', token: randomToken(16), createdAt: daysAgo(0), confirmedAt: null }
		]);
		await tx.insert(t.contactMessages).values({
			id: uuidv7(),
			name: 'Marie',
			email: 'marie@demo.be',
			topic: 'Coaching',
			message: 'Dag Femke, ik ben benieuwd of je ook een-op-een coaching aanbiedt rond prijzen. Warme groet, Marie',
			createdAt: daysAgo(1),
			read: false
		});
		await tx.insert(t.emailLog).values({ id: uuidv7(), template: 'welcome', to: 'student@demo.be', subject: welcome.subject, html: welcome.html, status: 'sent', messageId: `demo-${uuidv7().slice(-12)}`, createdAt: daysAgo(12) });
		// keep the sequences ahead of the seeded numbers
		await tx.execute(sql.raw(`select setval('order_number_seq', ${orderNo})`));
		await tx.execute(sql.raw(`select setval('invoice_number_seq', ${invoiceNo})`));
	});
}

function captionsFor(title: string, body: string): string[] {
	const sentences = body.replace(/\*/g, '').split(/(?<=[.!?])\s+/).filter(Boolean);
	return [`Welkom bij deze les: ${title.toLowerCase()}.`, ...sentences, 'Neem gerust even de tijd voor je verdergaat.'];
}
