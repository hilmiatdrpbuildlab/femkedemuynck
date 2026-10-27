import { and, asc, desc, eq, inArray, isNotNull, lte, or } from 'drizzle-orm';
import type { BlockContext, CardItem } from '$lib/blocks/context';
import { blockSchemas, MAX_SCRIPT_MOMENTS, schemaByType, scriptMomentCount, type Field } from '$lib/blocks/schema';
import type { Block, Media, Page, Post } from '$lib/types';
import { plainText } from '$lib/utils/inline';
import { planViews } from './commerce';
import { uuidv7 } from './crypto';
import { useDb, type DB } from './db';
import { courses, lessons, media, modules, pageRevisions, pages, posts } from './db/schema';
import { audit, nowIso } from './db/store';
import { mediaUrl } from './storage';

/* ------------------------------------------------------------------ scheduling */

/** Publish scheduled pages/posts whose time has come. Production: a Workers Cron Trigger; here also on request. */
export async function publishDue(db: DB) {
	const now = nowIso();
	const due = await db
		.select()
		.from(pages)
		.where(and(isNotNull(pages.scheduledAt), lte(pages.scheduledAt, now), or(eq(pages.status, 'scheduled'), eq(pages.status, 'published'))));
	for (const p of due) {
		await db.update(pages).set({ status: 'published', blocks: p.draft, publishedAt: p.scheduledAt, scheduledAt: null, updatedAt: now }).where(eq(pages.id, p.id));
		await audit(null, 'page.publish_scheduled', p.title, db);
	}
	await db.update(posts).set({ status: 'published' }).where(and(eq(posts.status, 'scheduled'), lte(posts.publishedAt, now)));
}

/* ------------------------------------------------------------------ reads */

export async function getPublishedPage(slug: string): Promise<Page | undefined> {
	const [p] = await useDb().select().from(pages).where(and(eq(pages.slug, slug), eq(pages.status, 'published'))).limit(1);
	return p;
}

export async function publishedPosts(kind: Post['kind']): Promise<Post[]> {
	return useDb().select().from(posts).where(and(eq(posts.kind, kind), eq(posts.status, 'published'))).orderBy(desc(posts.publishedAt));
}

function postCard(p: Post, mediaById: Map<string, Media>): CardItem {
	const date = new Date(p.publishedAt ?? p.createdAt);
	return {
		eyebrow: p.kind === 'brief' ? `Brief · ${date.toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' })}` : `Gids · ${p.readingMinutes} min`,
		title: p.title,
		body: p.excerpt,
		href: `/${p.kind === 'brief' ? 'brieven' : 'gidsen'}/${p.slug}`,
		imageUrl: mediaUrl(p.coverMediaId ? mediaById.get(p.coverMediaId) : null)
	};
}

export async function postCards(kind: Post['kind'], limit = 1000): Promise<CardItem[]> {
	const list = (await publishedPosts(kind)).slice(0, limit);
	const ids = list.map((p) => p.coverMediaId).filter((x): x is string => !!x);
	const ms = ids.length ? await useDb().select().from(media).where(inArray(media.id, ids)) : [];
	const byId = new Map(ms.map((m) => [m.id, m]));
	return list.map((p) => postCard(p, byId));
}

export async function curriculum() {
	const db = useDb();
	const [course] = await db.select().from(courses).limit(1);
	if (!course) return [];
	const mods = await db.select().from(modules).where(eq(modules.courseId, course.id)).orderBy(asc(modules.position));
	const ls = mods.length
		? await db.select().from(lessons).where(inArray(lessons.moduleId, mods.map((m) => m.id))).orderBy(asc(lessons.position))
		: [];
	return mods.map((m) => ({
		position: m.position,
		title: m.title,
		summary: m.summary,
		lessons: ls.filter((l) => l.moduleId === m.id).map((l) => ({ title: l.title, minutes: Math.round(l.durationS / 60), isPreview: l.isPreview }))
	}));
}

export async function buildContext(blocks: Block[], preview = false, allMedia = false): Promise<BlockContext> {
	const types = new Set(blocks.map((b) => b.type));
	const ctx: BlockContext = { plans: [], curriculum: [], lessonCount: 0, letters: [], guides: [], media: {}, preview };

	if (types.has('offer') || types.has('course-hero')) ctx.plans = await planViews();
	if (types.has('curriculum') || types.has('course-hero') || types.has('offer')) {
		ctx.curriculum = await curriculum();
		ctx.lessonCount = ctx.curriculum.reduce((n, m) => n + m.lessons.length, 0);
	}
	if (types.has('cards')) [ctx.letters, ctx.guides] = await Promise.all([postCards('brief', 3), postCards('gids', 3)]);

	const ids = blocks.flatMap((b) => mediaIdsIn(b.props));
	if (allMedia || ids.length) {
		const ms = await useDb()
			.select()
			.from(media)
			.where(allMedia ? and(eq(media.bucket, 'public'), eq(media.status, 'ready')) : inArray(media.id, ids));
		for (const m of ms) {
			const url = mediaUrl(m);
			if (url) ctx.media[m.id] = { url, alt: m.alt, width: m.width, height: m.height };
		}
	}
	return ctx;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Every media id in a block's props, including inside list items (e.g. brand logos). Image fields may also hold URLs. */
function mediaIdsIn(value: unknown): string[] {
	if (typeof value === 'string') return UUID.test(value) ? [value] : [];
	if (Array.isArray(value)) return value.flatMap(mediaIdsIn);
	if (value && typeof value === 'object') return Object.values(value).flatMap(mediaIdsIn);
	return [];
}

/** Context for the CMS preview: every data source, plus all public media, since the draft can change. */
export function previewContext(): Promise<BlockContext> {
	return buildContext(blockSchemas.map((s) => ({ id: s.type, type: s.type, props: {} })), true, true);
}

/* ------------------------------------------------------------------ validation */

export interface BlockIssue {
	blockId: string | null;
	message: string;
}

function emptyValue(field: Field, v: unknown): boolean {
	if (field.kind === 'list' || field.kind === 'strings') return !Array.isArray(v) || v.length === 0;
	if (field.kind === 'boolean') return false;
	return typeof v !== 'string' || v.trim() === '';
}

/** Brand rules the editor enforces, in kind words. */
export function validateBlocks(blocks: Block[]): BlockIssue[] {
	const issues: BlockIssue[] = [];
	for (const b of blocks) {
		const schema = schemaByType[b.type];
		if (!schema) {
			issues.push({ blockId: b.id, message: `Onbekend bloktype “${b.type}”.` });
			continue;
		}
		for (const f of schema.fields) {
			if (f.required && emptyValue(f, b.props[f.key])) issues.push({ blockId: b.id, message: `${schema.label}: “${f.label}” is nog leeg.` });
		}
	}
	if (scriptMomentCount(blocks) > MAX_SCRIPT_MOMENTS)
		issues.push({ blockId: null, message: `Er staan meer dan ${MAX_SCRIPT_MOMENTS} Allura-momenten op deze pagina. Houd het bij een naam, een groet, een woord.` });
	return issues;
}

/** Normalise submitted blocks: unknown props are dropped, ids kept. */
export function sanitizeBlocks(input: unknown): Block[] {
	if (!Array.isArray(input)) return [];
	const out: Block[] = [];
	for (const raw of input) {
		if (!raw || typeof raw !== 'object') continue;
		const r = raw as { id?: unknown; type?: unknown; props?: unknown };
		const schema = typeof r.type === 'string' ? schemaByType[r.type] : undefined;
		if (!schema) continue;
		const props: Record<string, unknown> = {};
		const src = (r.props && typeof r.props === 'object' ? r.props : {}) as Record<string, unknown>;
		for (const f of schema.fields) props[f.key] = coerce(f, src[f.key], schema.defaults[f.key]);
		out.push({ id: typeof r.id === 'string' ? r.id : uuidv7(), type: schema.type, props });
	}
	return out;
}

function coerce(f: Field, v: unknown, fallback: unknown): unknown {
	switch (f.kind) {
		case 'boolean':
			return v === true || v === 'true';
		case 'strings':
			return Array.isArray(v) ? v.map(String).map((s) => s.trim()).filter(Boolean) : [];
		case 'list':
			return Array.isArray(v)
				? v.map((item) => {
						const o: Record<string, unknown> = {};
						for (const sf of f.fields ?? []) o[sf.key] = coerce(sf, (item as Record<string, unknown>)?.[sf.key], '');
						return o;
					})
				: [];
		case 'select': {
			const s = typeof v === 'string' ? v : String(fallback ?? '');
			return f.options?.some((o) => o.value === s) ? s : (f.options?.[0]?.value ?? '');
		}
		default:
			return typeof v === 'string' ? v.slice(0, 4000) : '';
	}
}

/* ------------------------------------------------------------------ writes */

export async function saveRevision(page: Pick<Page, 'id' | 'title' | 'draft'>, authorId: string, note: string) {
	await useDb().insert(pageRevisions).values({ id: uuidv7(), pageId: page.id, title: page.title, blocks: page.draft, authorId, note, createdAt: nowIso() });
}

export async function pageRevisionsFor(pageId: string) {
	return useDb().select().from(pageRevisions).where(eq(pageRevisions.pageId, pageId)).orderBy(desc(pageRevisions.createdAt));
}

export function excerptFromBlocks(blocks: Block[]): string {
	const prose = blocks.find((b) => typeof b.props.body === 'string');
	return plainText(String(prose?.props.body ?? '')).slice(0, 160);
}

export { blockSchemas };

/** Images the editor can pick for blocks and covers. */
export async function publicImages() {
	const list = await useDb().select().from(media).where(and(eq(media.bucket, 'public'), eq(media.status, 'ready'))).orderBy(desc(media.createdAt));
	return list.filter((m) => m.mime.startsWith('image/')).map((m) => ({ id: m.id, url: mediaUrl(m)!, alt: m.alt, filename: m.filename }));
}
