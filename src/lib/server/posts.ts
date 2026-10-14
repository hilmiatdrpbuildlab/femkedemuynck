import { error } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import type { PostKind } from '$lib/types';
import { buildContext, postCards } from './content';
import { useDb } from './db';
import { posts } from './db/schema';

export async function loadPost(kind: PostKind, slug: string) {
	const [post] = await useDb().select().from(posts).where(and(eq(posts.kind, kind), eq(posts.slug, slug), eq(posts.status, 'published'))).limit(1);
	if (!post) error(404, 'Deze brief bestaat (nog) niet.');
	return {
		post: { kind: post.kind, title: post.title, excerpt: post.excerpt, body: post.body, publishedAt: post.publishedAt, readingMinutes: post.readingMinutes },
		ctx: await buildContext(post.body),
		more: (await postCards(kind)).filter((c) => !c.href.endsWith(`/${slug}`)).slice(0, 3)
	};
}
