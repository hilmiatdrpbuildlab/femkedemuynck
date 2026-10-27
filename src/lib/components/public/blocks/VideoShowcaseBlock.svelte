<!--
	VideoShowcase: campaign videos in phone frames (views big in italic, pill link to the
	platform), or organic videos as tilted polaroids. A click opens the shared lightbox.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import PhoneFrame from '../creator/PhoneFrame.svelte';
	import PlayButton from '../creator/PlayButton.svelte';
	import { play } from '../creator/lightbox.svelte';
	import { imageUrl, list, str, type BlockProps } from './types';

	type Item = { brand: string; caption: string; views: string; link: string; platform: string; videoUrl: string; poster: string };
	let { props, ctx }: BlockProps = $props();
	const items = $derived(list<Item>(props.items).map((v) => ({ ...v, posterUrl: imageUrl(ctx, v.poster) })));
	const polaroid = $derived(str(props.variant) === 'polaroid');
	const tilts = ['-rotate-2', 'rotate-[1.5deg]', '-rotate-1', 'rotate-[2.5deg]'];
	const linkLabel = (v: Item) => `Bekijk op ${v.platform || 'TikTok'}`;
	const open = (v: Item & { posterUrl: string }) =>
		v.videoUrl ? () => play({ title: v.brand, videoUrl: v.videoUrl, poster: v.posterUrl, views: v.views, link: v.link, linkLabel: linkLabel(v) }) : undefined;
</script>

<section id={str(props.anchor) || undefined} class={cn('scroll-mt-24 py-section-sm', str(props.surface) === 'ivoire' ? 'bg-ivoire' : 'bg-paper')}>
	<Container>
		<CreatorHeading badge={str(props.badge)} title={str(props.title)} intro={str(props.intro)} />

		{#if polaroid}
			<ul class="mt-12 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-4">
				{#each items as v, i (i)}
					<li class={cn('bg-paper p-2.5 pb-4 shadow-lift transition-transform duration-400 hover:rotate-0', tilts[i % 4])}>
						<button type="button" class="group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden bg-ivoire" aria-label="Speel video af: {v.brand}" onclick={open(v)}>
							{#if v.posterUrl}<img src={v.posterUrl} alt="" loading="lazy" class="h-full w-full object-cover" />{/if}
							<PlayButton />
							{#if v.views}<span class="absolute top-2.5 left-2.5 rounded-full bg-bordeaux px-2.5 py-1 text-[0.625rem] tracking-[0.14em] text-paper">▶ {v.views}</span>{/if}
						</button>
						<p class="mt-3 text-[0.625rem] tracking-[0.18em] text-ink-soft uppercase">{v.platform}{v.caption ? ` · ${v.caption}` : ''}</p>
						<p class="mt-1 font-display text-lg leading-snug text-bordeaux italic">{v.brand}</p>
					</li>
				{/each}
			</ul>
		{:else}
			<ul class="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
				{#each items as v, i (i)}
					<li class="mx-auto w-full max-w-75">
						<PhoneFrame poster={v.posterUrl} label="Speel video af: {v.brand}" onplay={open(v)} />
						<div class="mt-5 flex items-start justify-between gap-4 border-t border-bordeaux pt-4">
							<div>
								<p class="text-[0.6875rem] tracking-[0.2em] text-espresso uppercase">{v.brand}</p>
								{#if v.caption}<p class="mt-1 text-[0.6875rem] tracking-[0.14em] text-ink-soft uppercase">{v.caption}</p>{/if}
							</div>
							{#if v.views}<p class="font-display text-4xl leading-none text-bordeaux italic">{v.views}</p>{/if}
						</div>
						{#if v.link}
							<a
								href={v.link}
								target="_blank"
								rel="noopener"
								class="mt-4 inline-flex min-h-10 items-center rounded-full border border-bordeaux px-4 text-[0.6875rem] tracking-[0.18em] text-bordeaux uppercase transition-colors duration-400 hover:bg-bordeaux hover:text-paper"
								>{linkLabel(v)} ↗</a
							>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}

		{#if str(props.footnote)}
			<p class="mt-14 max-w-3xl font-display text-[clamp(1.4rem,1.1rem+1vw,1.9rem)] leading-snug text-espresso italic">{str(props.footnote)}</p>
		{/if}
	</Container>
</section>
