/**
 * Content migrations: one-time edits to CMS content in a database that was seeded earlier.
 * Each runs once (recorded in audit_log as `content.migrate`), saves a revision so Femke can
 * roll back in the editor, and never touches a page she has deleted.
 */
import { and, eq } from 'drizzle-orm';
import type { Block } from '$lib/types';
import { uuidv7 } from '../crypto';
import type { DB } from './index';
import { CDN, OLD_CDN } from './creator-data';
import { auditLog, pageRevisions, pages, users } from './schema';
import { creatorPages, homeCreatorBlocks, marquee } from './seed-creator';
import { academyVoiceBlocks, COLOFON, homeVoiceTail, overVoiceBlocks, SEO } from './seed-voice';
import { nowIso } from './store';

interface Migration {
	key: string;
	run: (db: DB, authorId: string | null) => Promise<void>;
}

async function editPage(db: DB, authorId: string | null, slug: string, note: string, fn: (blocks: Block[]) => Block[]) {
	const [p] = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
	if (!p) return;
	const now = nowIso();
	const blocks = fn(structuredClone(p.blocks));
	const draft = fn(structuredClone(p.draft));
	await db.update(pages).set({ blocks, draft, updatedAt: now }).where(eq(pages.id, p.id));
	if (authorId) await db.insert(pageRevisions).values({ id: uuidv7(), pageId: p.id, title: p.title, blocks, authorId, note, createdAt: now });
}

async function setSeo(db: DB, slug: string, seo: { title: string; description: string }) {
	const [p] = await db.select({ id: pages.id, seo: pages.seo }).from(pages).where(eq(pages.slug, slug)).limit(1);
	if (p) await db.update(pages).set({ seo: { ...(p.seo as object), ...seo }, updatedAt: nowIso() }).where(eq(pages.id, p.id));
}

/** Text of a block prop, if the block exists. */
const prop = (blocks: Block[], type: string, key: string) => {
	const v = blocks.find((x) => x.type === type)?.props[key];
	return typeof v === 'string' && v ? v : undefined;
};

const migrations: Migration[] = [
	{
		// Femke's feedback (Oct 2026): align with byfxm.com/ugc and /socials.
		key: '2026-10-creator-pages',
		async run(db) {
			const now = nowIso();
			for (const p of creatorPages()) {
				const [existing] = await db.select({ id: pages.id }).from(pages).where(eq(pages.slug, p.slug)).limit(1);
				if (existing) continue;
				await db.insert(pages).values({
					id: uuidv7(),
					slug: p.slug,
					title: p.title,
					status: 'published',
					blocks: p.blocks,
					draft: structuredClone(p.blocks),
					seo: p.seo,
					publishedAt: now,
					scheduledAt: null,
					system: false,
					createdAt: now,
					updatedAt: now
				});
			}
		}
	},
	{
		key: '2026-10-home-arch-hero',
		async run(db, authorId) {
			await editPage(db, authorId, '', 'Nieuwe look: boog-hero, logoband en drie ingangen', (blocks) => {
				const rest = blocks.filter((b) => b.type !== 'hero' && b.type !== 'brand-strip' && b.type !== 'arch-hero');
				return [...homeCreatorBlocks(), ...rest];
			});
			await editPage(db, authorId, 'academy', 'Logo’s in volle kleur', (blocks) => blocks.map((b) => (b.type === 'brand-strip' ? marquee() : b)));
		}
	},
	{
		// Portfolio media copied from her old CDN into our own bucket; rewrite the URLs in place
		// (no new revision, and old revisions too, so rolling back keeps working).
		key: '2026-10-self-host-media',
		async run(db) {
			const move = <T>(v: T): T => JSON.parse(JSON.stringify(v).split(OLD_CDN).join(CDN));
			for (const p of await db.select().from(pages)) {
				if (!JSON.stringify([p.blocks, p.draft, p.seo]).includes(OLD_CDN)) continue;
				await db.update(pages).set({ blocks: move(p.blocks), draft: move(p.draft), seo: move(p.seo) }).where(eq(pages.id, p.id));
			}
			for (const r of await db.select({ id: pageRevisions.id, blocks: pageRevisions.blocks }).from(pageRevisions)) {
				if (JSON.stringify(r.blocks).includes(OLD_CDN)) await db.update(pageRevisions).set({ blocks: move(r.blocks) }).where(eq(pageRevisions.id, r.id));
			}
		}
	},
	{
		// Femke (7 Dec 2026): follow the voice and look of her new sales page,
		// femkedemuynck.com/thepaidcreatoracademy. Replaces the placeholder "rustige gids" copy,
		// fixes the facts (8 modules, Evergem, ugc@byfxm.com) and drops the invented testimonials.
		key: '2026-12-sales-page-voice',
		async run(db, authorId) {
			const evergem = (blocks: Block[]) =>
				blocks.map((x) =>
					typeof x.props.sideLeft === 'string' && x.props.sideLeft.includes('Gent')
						? { ...x, props: { ...x.props, sideLeft: x.props.sideLeft.replace('Creator & marketeer', 'Content creator & UGC expert').replace('Gent', 'Evergem') } }
						: x
				);
			const top = new Set(['arch-hero', 'logo-marquee', 'feature-cards']);
			await editPage(db, authorId, '', 'Femkes eigen stem, zoals op haar salespagina', (blocks) => {
				// keep the hero, logo band and entry cards once each (older migrations could double them)
				const seen = new Set<string>();
				const kept = blocks.filter((x) => top.has(x.type) && !seen.has(x.type) && !!seen.add(x.type));
				return [...evergem(kept), ...homeVoiceTail()];
			});
			await editPage(db, authorId, 'over', 'Femkes eigen verhaal', () => overVoiceBlocks());
			await editPage(db, authorId, 'academy', 'Salespagina gevolgd: 8 modules, echte resultaten, garantie', (blocks) =>
				academyVoiceBlocks({ heroPortrait: prop(blocks, 'course-hero', 'portraitMediaId'), authorPortrait: prop(blocks, 'author-note', 'portraitMediaId') })
			);
			await editPage(db, authorId, 'ugc', 'Evergem', evergem);
			await editPage(db, authorId, 'mediakit', 'Evergem', evergem);
			await editPage(db, authorId, 'colofon', 'Juiste bedrijfsgegevens', (blocks) =>
				blocks.map((x) => (x.type === 'prose' ? { ...x, props: { ...x.props, body: COLOFON.join('\n\n') } } : x))
			);
			await setSeo(db, '', SEO.home);
			await setSeo(db, 'over', SEO.over);
			await setSeo(db, 'academy', SEO.academy);
		}
	}
];

const g = globalThis as typeof globalThis & { __fdmMigrated?: Promise<void> };

export function runContentMigrations(db: DB): Promise<void> {
	return (g.__fdmMigrated ??= (async () => {
		const [admin] = await db.select({ id: users.id }).from(users).where(eq(users.role, 'admin')).limit(1);
		for (const m of migrations) {
			const [done] = await db
				.select({ id: auditLog.id })
				.from(auditLog)
				.where(and(eq(auditLog.action, 'content.migrate'), eq(auditLog.target, m.key)))
				.limit(1);
			if (done) continue;
			await db.transaction(async (tx) => {
				await m.run(tx as unknown as DB, admin?.id ?? null);
				await tx.insert(auditLog).values({ id: uuidv7(), actorId: null, action: 'content.migrate', target: m.key, createdAt: nowIso() });
			});
			console.info(`[fdm] content migration ${m.key} applied`);
		}
	})().catch((e) => {
		g.__fdmMigrated = undefined;
		throw e;
	}));
}
