import { loadPublicPage } from '$lib/server/pages';
import type { PageServerLoad } from './$types';

// Every CMS page (over, academy, legal, and pages Femke creates) renders through the block registry.
export const load: PageServerLoad = ({ params }) => loadPublicPage(params.slug.replace(/\/$/, ''));
