import { error } from '@sveltejs/kit';
import { buildContext, getPublishedPage } from './content';
import { jsonLdFor } from './seo';

export async function loadPublicPage(slug: string) {
	const page = await getPublishedPage(slug);
	if (!page) error(404, 'Deze pagina bestaat (nog) niet.');
	return {
		page: { id: page.id, slug: page.slug, title: page.title, seo: page.seo, blocks: page.blocks },
		ctx: await buildContext(page.blocks),
		jsonLd: await jsonLdFor(slug)
	};
}
