// Domain types shared by server and client. Mirrors the execution plan's data model.
// Money is integer cents + currency code. Every row has id, createdAt, updatedAt.

export type ID = string;
export type ISODate = string;

interface Row {
	id: ID;
	createdAt: ISODate;
	updatedAt: ISODate;
}

/* ---------- Identity ---------- */
export type Role = 'admin' | 'editor' | 'student';

export interface User extends Row {
	email: string;
	name: string;
	role: Role;
	locale: 'nl-BE';
	passwordHash: string;
}
export type PublicUser = Omit<User, 'passwordHash'>;

export interface Session {
	id: ID; // sha-256 of the cookie token
	userId: ID;
	expiresAt: ISODate;
	createdAt: ISODate;
}

/* ---------- Content ---------- */
export type ContentStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export interface Block {
	id: ID;
	type: string;
	props: Record<string, unknown>;
}

export interface Seo {
	title: string;
	description: string;
}

export interface Page extends Row {
	slug: string; // '' = home
	title: string;
	status: ContentStatus;
	blocks: Block[]; // the live (published) version
	draft: Block[]; // what the editor works on
	seo: Seo;
	publishedAt: ISODate | null;
	scheduledAt: ISODate | null;
	system?: boolean; // home/academy/legal: slug locked, not deletable
}

export interface PageRevision {
	id: ID;
	pageId: ID;
	title: string;
	blocks: Block[];
	authorId: ID;
	note: string;
	createdAt: ISODate;
}

export type Bucket = 'public' | 'private';
export interface Media extends Row {
	storageKey: string;
	bucket: Bucket;
	filename: string;
	mime: string;
	width: number | null;
	height: number | null;
	alt: string;
	size: number;
	status: 'pending' | 'ready';
}

export type PostKind = 'brief' | 'gids';
export interface Post extends Row {
	kind: PostKind;
	slug: string;
	title: string;
	excerpt: string;
	body: Block[];
	coverMediaId: ID | null;
	status: ContentStatus;
	publishedAt: ISODate | null;
	readingMinutes: number;
}

/* ---------- Course ---------- */
export interface Course extends Row {
	slug: string;
	title: string;
	status: ContentStatus;
	communityUrl: string;
}
export interface Module extends Row {
	courseId: ID;
	position: number;
	title: string;
	summary: string;
}
export interface Lesson extends Row {
	moduleId: ID;
	position: number;
	slug: string;
	title: string;
	videoRef: string; // Cloudflare Stream video id in production; demo id here
	durationS: number;
	body: string;
	captions: string[];
	isPreview: boolean;
}
export interface LessonResource extends Row {
	lessonId: ID;
	mediaId: ID | null;
	label: string;
	fileType: 'PDF' | 'DOCX' | 'XLSX' | 'TXT';
	sizeKb: number;
	content: string; // demo payload, served as a download
}

/* ---------- Commerce ---------- */
export interface Product extends Row {
	slug: string;
	title: string;
	courseId: ID;
	vatRate: number; // 0.21
	currency: 'EUR';
}
export interface PricePlan extends Row {
	productId: ID;
	instalments: 1 | 2 | 3;
	amountCents: number; // per instalment, excl. VAT
	totalCents: number; // sum, excl. VAT
	label: string;
	active: boolean;
}

export type OrderStatus = 'pending' | 'active' | 'paid' | 'past_due' | 'refunded' | 'cancelled';
export interface Order extends Row {
	number: string;
	userId: ID | null; // null after the customer was erased (GDPR); kept for accounting
	pricePlanId: ID;
	status: OrderStatus;
	provider: string;
	providerRef: string;
	vatNumber: string | null;
	companyName: string | null;
	billingCountry: string;
	vatRate: number;
	withdrawalWaiverAt: ISODate;
	graceUntil: ISODate | null;
	refundedAt: ISODate | null;
}

export type PaymentStatus = 'open' | 'pending' | 'paid' | 'failed' | 'refunded';
export interface Payment extends Row {
	orderId: ID;
	sequence: number;
	amountCents: number; // excl. VAT
	vatCents: number;
	status: PaymentStatus;
	providerPaymentId: string;
	dueAt: ISODate;
	paidAt: ISODate | null;
	invoiceNumber: string | null;
	attempts: number;
}

export type EnrolmentStatus = 'active' | 'paused' | 'revoked';
export interface Enrolment extends Row {
	userId: ID;
	courseId: ID;
	orderId: ID;
	status: EnrolmentStatus;
	grantedAt: ISODate;
}

/* ---------- Learning ---------- */
export interface LessonProgress {
	userId: ID;
	lessonId: ID;
	positionS: number;
	completedAt: ISODate | null;
	updatedAt: ISODate;
}
export interface LessonNote {
	userId: ID;
	lessonId: ID;
	body: string;
	updatedAt: ISODate;
}

/* ---------- System ---------- */
export interface WebhookEvent {
	id: ID;
	provider: string;
	eventId: string;
	type: string;
	payload: unknown;
	processedAt: ISODate | null;
	result: string;
	createdAt: ISODate;
}
export interface AuditEntry {
	id: ID;
	actorId: ID | null;
	action: string;
	target: string;
	createdAt: ISODate;
}
export interface EmailLog {
	id: ID;
	template: string;
	to: string;
	subject: string;
	html: string;
	status: 'sent' | 'blocked';
	messageId: string;
	createdAt: ISODate;
}
export interface Contact {
	email: string;
	name: string;
	lists: string[];
	attributes: Record<string, string>;
	marketingConsent: boolean;
	updatedAt: ISODate;
}
export interface Subscriber {
	id: ID;
	email: string;
	status: 'pending' | 'confirmed';
	token: string;
	createdAt: ISODate;
	confirmedAt: ISODate | null;
}
export interface ContactMessage {
	id: ID;
	name: string;
	email: string;
	topic: string;
	message: string;
	createdAt: ISODate;
	read: boolean;
}
