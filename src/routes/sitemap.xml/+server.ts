import { eq } from 'drizzle-orm';
import { config } from '$lib/server/config';
import { useDb } from '$lib/server/db';
import { pages, posts } from '$lib/server/db/schema';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const db = useDb();
	const [ps, ls] = await Promise.all([
		db.select({ slug: pages.slug, updatedAt: pages.updatedAt }).from(pages).where(eq(pages.status, 'published')),
		db.select({ slug: posts.slug, kind: posts.kind, updatedAt: posts.updatedAt }).from(posts).where(eq(posts.status, 'published'))
	]);
	const today = new Date().toISOString();
	const urls = [
		...ps.map((p) => ({ loc: `/${p.slug}`, lastmod: p.updatedAt })),
		{ loc: '/brieven', lastmod: today },
		{ loc: '/gidsen', lastmod: today },
		{ loc: '/contact', lastmod: today },
		...ls.map((p) => ({ loc: `/${p.kind === 'brief' ? 'brieven' : 'gidsen'}/${p.slug}`, lastmod: p.updatedAt }))
	];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `\t<url><loc>${config.siteUrl}${u.loc === '/' ? '' : u.loc}</loc><lastmod>${u.lastmod.slice(0, 10)}</lastmod></url>`).join('\n')}
</urlset>`;
	return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};
