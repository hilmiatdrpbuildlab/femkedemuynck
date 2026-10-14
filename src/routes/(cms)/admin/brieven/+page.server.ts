import { desc } from 'drizzle-orm';
import { useDb } from '$lib/server/db';
import { posts } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	posts: (await useDb().select().from(posts).orderBy(desc(posts.updatedAt))).map((p) => ({
		id: p.id,
		title: p.title,
		slug: p.slug,
		kind: p.kind,
		status: p.status,
		publishedAt: p.publishedAt,
		updatedAt: p.updatedAt
	}))
});
