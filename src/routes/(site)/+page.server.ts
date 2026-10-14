import { loadPublicPage } from '$lib/server/pages';
import type { PageServerLoad } from './$types';

// Home is a CMS page (slug ''), rendered from blocks like every other page.
export const load: PageServerLoad = () => loadPublicPage('');
