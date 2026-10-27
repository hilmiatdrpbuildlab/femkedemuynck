/**
 * Content migrations: one-time edits to CMS content in a database that was seeded earlier.
 * Each runs once (recorded in audit_log as `content.migrate`), saves a revision so Femke can
 * roll back in the editor, and never touches a page she has deleted.
 */
import { and, eq } from 'drizzle-orm';
import type { Block } from '$lib/types';
import { uuidv7 } from '../crypto';
import type { DB } from './index';
import { auditLog, pageRevisions, pages, users } from './schema';
import { creatorPages, homeCreatorBlocks, marquee } from './seed-creator';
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
