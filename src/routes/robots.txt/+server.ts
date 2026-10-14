import { config } from '$lib/server/config';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () =>
	new Response(
		['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /learn', 'Disallow: /checkout', 'Disallow: /preview', 'Disallow: /demo-betaling', '', `Sitemap: ${config.siteUrl}/sitemap.xml`, ''].join('\n'),
		{ headers: { 'content-type': 'text/plain; charset=utf-8' } }
	);
