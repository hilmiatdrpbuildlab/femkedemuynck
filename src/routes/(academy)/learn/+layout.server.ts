import { learnerAccess } from '$lib/server/commerce';
import { useDb } from '$lib/server/db';
import { courses } from '$lib/server/db/schema';
import type { LayoutServerLoad } from './$types';

// Access rules: enrolled (active), paused (missed instalment after grace), revoked (refunded).
export const load: LayoutServerLoad = async ({ locals }) => {
	const user = locals.user!;
	const [{ state, order }, [course]] = await Promise.all([learnerAccess(user.id), useDb().select().from(courses).limit(1)]);
	return {
		access: user.role === 'student' ? state : 'active',
		pastDue: order?.status === 'past_due' ? order.graceUntil : null,
		course: { title: course.title, communityUrl: course.communityUrl }
	};
};
