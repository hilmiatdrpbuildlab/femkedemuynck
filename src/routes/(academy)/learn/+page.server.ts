import { courseOutline } from '$lib/server/learning';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, parent }) => {
	const { access } = await parent();
	if (access !== 'active') return { outline: null };
	return { outline: await courseOutline(locals.user!.id) };
};
