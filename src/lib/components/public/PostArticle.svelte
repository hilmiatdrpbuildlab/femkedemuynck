<!-- A letter or guide, set like the newsletter in the brand book: Bordeaux masthead, then the text on Paper. -->
<script lang="ts">
	import type { BlockContext, CardItem } from '$lib/blocks/context';
	import { Card, Container, Link, Section } from '$lib/components/ui';
	import type { Block } from '$lib/types';
	import { formatDate } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import BlockRenderer from './BlockRenderer.svelte';
	import Seo from './Seo.svelte';

	let {
		post,
		ctx,
		more
	}: {
		post: { kind: string; title: string; excerpt: string; body: Block[]; publishedAt: string | null; readingMinutes: number };
		ctx: BlockContext;
		more: CardItem[];
	} = $props();
	const isLetter = $derived(post.kind === 'brief');
</script>

<Seo title={`${post.title} · Femke De Muynck`} description={post.excerpt} type="article" />

<header class="bg-bordeaux px-gutter py-16 text-center text-ivoire sm:py-20">
	<p class="type-eyebrow text-ivoire/80">
		— {isLetter ? 'Brief' : 'Gids'} · {formatDate(post.publishedAt)} · {post.readingMinutes} min —
	</p>
	<h1 class="type-h1 mx-auto mt-6 max-w-[18ch] text-ivoire!">{@html inline(post.title, { heading: true })}</h1>
	<p class="type-epigraph mx-auto mt-6 max-w-xl text-ivoire/85">{post.excerpt}</p>
</header>

<article class="pt-8">
	<BlockRenderer blocks={post.body} {ctx} />
</article>

<div class="border-t border-line-soft bg-ivoire py-4 text-center">
	<p class="type-eyebrow text-bordeaux">— <Link href={isLetter ? '/brieven' : '/gidsen'}>{isLetter ? 'Alle brieven' : 'Alle gidsen'}</Link> —</p>
</div>

{#if more.length}
	<Section density="sm">
		<Container>
			<p class="type-eyebrow border-b border-line pb-5 text-bordeaux">Lees verder</p>
			<div class="mt-10 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
				{#each more as item (item.href)}
					<Card href={item.href} eyebrow={item.eyebrow} title={item.title} body={item.body} imageUrl={item.imageUrl} />
				{/each}
			</div>
		</Container>
	</Section>
{/if}
