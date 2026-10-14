import { loadPost } from '$lib/server/posts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => loadPost('brief', params.slug);
