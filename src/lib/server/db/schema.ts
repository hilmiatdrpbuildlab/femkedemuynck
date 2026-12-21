/**
 * Drizzle schema for Neon Postgres (execution plan: data model, six groups).
 * Money is integer cents; every table has a UUID v7 id (generated in the app) and timestamps.
 * Timestamps are timestamptz, exposed to the app as ISO strings.
 */
import { sql } from 'drizzle-orm';
import {
	boolean,
	customType,
	doublePrecision,
	index,
	integer,
	jsonb,
	pgSequence,
	pgTable,
	primaryKey,
	text,
	uniqueIndex,
	uuid
} from 'drizzle-orm/pg-core';
import type { Block, Seo } from '$lib/types';

/** timestamptz <-> ISO-8601 string */
const ts = customType<{ data: string; driverData: string | Date }>({
	dataType: () => 'timestamp with time zone',
	toDriver: (v) => v,
	fromDriver: (v) => new Date(v).toISOString()
});

const bytea = customType<{ data: Uint8Array; driverData: Uint8Array }>({ dataType: () => 'bytea' });

const timestamps = {
	createdAt: ts('created_at').notNull().default(sql`now()`),
	updatedAt: ts('updated_at').notNull().default(sql`now()`)
};

export const orderNumberSeq = pgSequence('order_number_seq', { startWith: 1001 });
export const invoiceNumberSeq = pgSequence('invoice_number_seq', { startWith: 1 });

/* ---------------- Identity ---------------- */
export const users = pgTable('users', {
	id: uuid('id').primaryKey(),
	email: text('email').notNull().unique(),
	name: text('name').notNull(),
	role: text('role', { enum: ['admin', 'editor', 'student'] }).notNull().default('student'),
	locale: text('locale', { enum: ['nl-BE'] }).notNull().default('nl-BE'),
	passwordHash: text('password_hash').notNull(),
	...timestamps
});

export const sessions = pgTable(
	'sessions',
	{
		id: text('id').primaryKey(), // sha-256 of the cookie token
		userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
		expiresAt: ts('expires_at').notNull(),
		createdAt: ts('created_at').notNull().default(sql`now()`)
	},
	(t) => [index('sessions_user_idx').on(t.userId)]
);

/* ---------------- Content ---------------- */
export const pages = pgTable('pages', {
	id: uuid('id').primaryKey(),
	slug: text('slug').notNull().unique(),
	title: text('title').notNull(),
	status: text('status', { enum: ['draft', 'scheduled', 'published', 'archived'] }).notNull().default('draft'),
	blocks: jsonb('blocks').$type<Block[]>().notNull().default([]),
	draft: jsonb('draft').$type<Block[]>().notNull().default([]),
	seo: jsonb('seo').$type<Seo>().notNull().default({ title: '', description: '' }),
	publishedAt: ts('published_at'),
	scheduledAt: ts('scheduled_at'),
	system: boolean('system').notNull().default(false),
	...timestamps
});

export const pageRevisions = pgTable(
	'page_revisions',
	{
		id: uuid('id').primaryKey(),
		pageId: uuid('page_id').notNull().references(() => pages.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		blocks: jsonb('blocks').$type<Block[]>().notNull(),
		authorId: uuid('author_id'),
		note: text('note').notNull().default(''),
		createdAt: ts('created_at').notNull().default(sql`now()`)
	},
	(t) => [index('page_revisions_page_idx').on(t.pageId, t.createdAt)]
);

export const media = pgTable('media', {
	id: uuid('id').primaryKey(),
	storageKey: text('storage_key').notNull(),
	bucket: text('bucket', { enum: ['public', 'private'] }).notNull(),
	filename: text('filename').notNull(),
	mime: text('mime').notNull(),
	width: integer('width'),
	height: integer('height'),
	alt: text('alt').notNull().default(''),
	size: integer('size').notNull().default(0),
	status: text('status', { enum: ['pending', 'ready'] }).notNull().default('ready'),
	...timestamps
});

/** Fallback blob store, used only when no S3 (Neon object storage) credentials are configured. */
export const mediaBlobs = pgTable('media_blobs', {
	key: text('key').primaryKey(), // `${bucket}/${storageKey}`
	bytes: bytea('bytes').notNull(),
	createdAt: ts('created_at').notNull().default(sql`now()`)
});

export const posts = pgTable(
	'posts',
	{
		id: uuid('id').primaryKey(),
		kind: text('kind', { enum: ['brief', 'gids'] }).notNull(),
		slug: text('slug').notNull(),
		title: text('title').notNull(),
		excerpt: text('excerpt').notNull().default(''),
		body: jsonb('body').$type<Block[]>().notNull().default([]),
		coverMediaId: uuid('cover_media_id'),
		status: text('status', { enum: ['draft', 'scheduled', 'published', 'archived'] }).notNull().default('draft'),
		publishedAt: ts('published_at'),
		readingMinutes: integer('reading_minutes').notNull().default(3),
		...timestamps
	},
	(t) => [uniqueIndex('posts_kind_slug_idx').on(t.kind, t.slug)]
);

/* ---------------- Course ---------------- */
export const courses = pgTable('courses', {
	id: uuid('id').primaryKey(),
	slug: text('slug').notNull().unique(),
	title: text('title').notNull(),
	status: text('status', { enum: ['draft', 'scheduled', 'published', 'archived'] }).notNull().default('published'),
	communityUrl: text('community_url').notNull().default(''),
	...timestamps
});

export const modules = pgTable('modules', {
	id: uuid('id').primaryKey(),
	courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
	position: integer('position').notNull(),
	title: text('title').notNull(),
	summary: text('summary').notNull().default(''),
	...timestamps
});

export const lessons = pgTable(
	'lessons',
	{
		id: uuid('id').primaryKey(),
		moduleId: uuid('module_id').notNull().references(() => modules.id, { onDelete: 'restrict' }),
		position: integer('position').notNull(),
		slug: text('slug').notNull().unique(),
		title: text('title').notNull(),
		videoRef: text('video_ref').notNull().default(''),
		durationS: integer('duration_s').notNull().default(600),
		body: text('body').notNull().default(''),
		captions: jsonb('captions').$type<string[]>().notNull().default([]),
		isPreview: boolean('is_preview').notNull().default(false),
		...timestamps
	},
	(t) => [index('lessons_module_pos_idx').on(t.moduleId, t.position)]
);

export const lessonResources = pgTable('lesson_resources', {
	id: uuid('id').primaryKey(),
	lessonId: uuid('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
	mediaId: uuid('media_id'),
	label: text('label').notNull(),
	fileType: text('file_type', { enum: ['PDF', 'DOCX', 'XLSX', 'TXT'] }).notNull(),
	sizeKb: integer('size_kb').notNull().default(0),
	content: text('content').notNull().default(''),
	...timestamps
});

/* ---------------- Commerce ---------------- */
export const products = pgTable('products', {
	id: uuid('id').primaryKey(),
	slug: text('slug').notNull().unique(),
	title: text('title').notNull(),
	courseId: uuid('course_id').notNull().references(() => courses.id),
	vatRate: doublePrecision('vat_rate').notNull().default(0.21),
	currency: text('currency', { enum: ['EUR'] }).notNull().default('EUR'),
	...timestamps
});

export const pricePlans = pgTable('price_plans', {
	id: uuid('id').primaryKey(),
	productId: uuid('product_id').notNull().references(() => products.id),
	instalments: integer('instalments').$type<1 | 2 | 3>().notNull(),
	amountCents: integer('amount_cents').notNull(),
	totalCents: integer('total_cents').notNull(),
	label: text('label').notNull(),
	active: boolean('active').notNull().default(true),
	...timestamps
});

export const orders = pgTable(
	'orders',
	{
		id: uuid('id').primaryKey(),
		number: text('number').notNull().unique(),
		userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
		pricePlanId: uuid('price_plan_id').notNull().references(() => pricePlans.id),
		status: text('status', { enum: ['pending', 'active', 'paid', 'past_due', 'refunded', 'cancelled'] }).notNull(),
		provider: text('provider').notNull(),
		providerRef: text('provider_ref').notNull().unique(),
		vatNumber: text('vat_number'),
		companyName: text('company_name'),
		billingCountry: text('billing_country').notNull(),
		vatRate: doublePrecision('vat_rate').notNull(),
		withdrawalWaiverAt: ts('withdrawal_waiver_at').notNull(),
		graceUntil: ts('grace_until'),
		refundedAt: ts('refunded_at'),
		...timestamps
	},
	(t) => [index('orders_user_idx').on(t.userId)]
);

export const payments = pgTable(
	'payments',
	{
		id: uuid('id').primaryKey(),
		orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
		sequence: integer('sequence').notNull(),
		amountCents: integer('amount_cents').notNull(),
		vatCents: integer('vat_cents').notNull(),
		status: text('status', { enum: ['open', 'pending', 'paid', 'failed', 'refunded'] }).notNull(),
		providerPaymentId: text('provider_payment_id').notNull().default(''),
		dueAt: ts('due_at').notNull(),
		paidAt: ts('paid_at'),
		invoiceNumber: text('invoice_number').unique(),
		attempts: integer('attempts').notNull().default(0),
		...timestamps
	},
	(t) => [index('payments_provider_idx').on(t.providerPaymentId), index('payments_order_idx').on(t.orderId)]
);

export const enrolments = pgTable('enrolments', {
	id: uuid('id').primaryKey(),
	userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
	courseId: uuid('course_id').notNull().references(() => courses.id),
	orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
	status: text('status', { enum: ['active', 'paused', 'revoked'] }).notNull(),
	grantedAt: ts('granted_at').notNull(),
	...timestamps
});

/* ---------------- Learning ---------------- */
export const lessonProgress = pgTable(
	'lesson_progress',
	{
		userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
		lessonId: uuid('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
		positionS: integer('position_s').notNull().default(0),
		completedAt: ts('completed_at'),
		updatedAt: ts('updated_at').notNull().default(sql`now()`)
	},
	(t) => [primaryKey({ columns: [t.userId, t.lessonId] })]
);

export const lessonNotes = pgTable(
	'lesson_notes',
	{
		userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
		lessonId: uuid('lesson_id').notNull().references(() => lessons.id, { onDelete: 'cascade' }),
		body: text('body').notNull().default(''),
		updatedAt: ts('updated_at').notNull().default(sql`now()`)
	},
	(t) => [primaryKey({ columns: [t.userId, t.lessonId] })]
);

/* ---------------- System ---------------- */
export const webhookEvents = pgTable(
	'webhook_events',
	{
		id: uuid('id').primaryKey(),
		provider: text('provider').notNull(),
		eventId: text('event_id').notNull(),
		type: text('type').notNull(),
		payload: jsonb('payload').notNull(),
		processedAt: ts('processed_at'),
		result: text('result').notNull().default(''),
		createdAt: ts('created_at').notNull().default(sql`now()`)
	},
	(t) => [uniqueIndex('webhook_events_provider_event_idx').on(t.provider, t.eventId)]
);

/**
 * HeyClients → Scrada bridge: one row per HeyClients transaction we looked at.
 * `sent`: in Scrada (hash = what was sent, so unchanged sales are not resent).
 * `held`: not sent because a human must look first (problems says why); retried every run.
 */
export const scradaSync = pgTable(
	'scrada_sync',
	{
		saleId: text('sale_id').primaryKey(),
		status: text('status').notNull(),
		receiptId: text('receipt_id').notNull().default(''),
		hash: text('hash').notNull().default(''),
		scradaId: text('scrada_id').notNull().default(''),
		/** Belgian day the sale belongs to (YYYY-MM-DD). */
		saleDay: text('sale_day').notNull(),
		amountCents: integer('amount_cents').notNull().default(0),
		problems: jsonb('problems').$type<{ code: string; detail: string }[]>().notNull().default([]),
		sentAt: ts('sent_at'),
		/** Problem codes Femke was last e-mailed about (so each problem is mailed once). */
		notifiedKey: text('notified_key').notNull().default(''),
		notifiedAt: ts('notified_at'),
		...timestamps
	},
	(t) => [index('scrada_sync_status_idx').on(t.status, t.saleDay)]
);

export const auditLog = pgTable('audit_log', {
	id: uuid('id').primaryKey(),
	actorId: uuid('actor_id'),
	action: text('action').notNull(),
	target: text('target').notNull(),
	createdAt: ts('created_at').notNull().default(sql`now()`)
});

export const emailLog = pgTable('email_log', {
	id: uuid('id').primaryKey(),
	template: text('template').notNull(),
	to: text('to').notNull(),
	subject: text('subject').notNull(),
	html: text('html').notNull(),
	status: text('status', { enum: ['sent', 'blocked'] }).notNull(),
	messageId: text('message_id').notNull(),
	createdAt: ts('created_at').notNull().default(sql`now()`)
});

/** Mirror of the Brevo contact sync (lists + attributes). Marketing consent kept separate. */
export const contacts = pgTable('contacts', {
	email: text('email').primaryKey(),
	name: text('name').notNull().default(''),
	lists: jsonb('lists').$type<string[]>().notNull().default([]),
	attributes: jsonb('attributes').$type<Record<string, string>>().notNull().default({}),
	marketingConsent: boolean('marketing_consent').notNull().default(false),
	updatedAt: ts('updated_at').notNull().default(sql`now()`)
});

export const subscribers = pgTable('subscribers', {
	id: uuid('id').primaryKey(),
	email: text('email').notNull().unique(),
	status: text('status', { enum: ['pending', 'confirmed'] }).notNull().default('pending'),
	token: text('token').notNull().unique(),
	createdAt: ts('created_at').notNull().default(sql`now()`),
	confirmedAt: ts('confirmed_at')
});

export const contactMessages = pgTable('contact_messages', {
	id: uuid('id').primaryKey(),
	name: text('name').notNull(),
	email: text('email').notNull(),
	topic: text('topic').notNull(),
	message: text('message').notNull(),
	read: boolean('read').notNull().default(false),
	createdAt: ts('created_at').notNull().default(sql`now()`)
});

/** Fixed-window rate limits (login, checkout). Production alternative: Workers Rate Limiting binding. */
export const rateLimits = pgTable('rate_limits', {
	key: text('key').primaryKey(),
	count: integer('count').notNull(),
	resetAt: ts('reset_at').notNull()
});
