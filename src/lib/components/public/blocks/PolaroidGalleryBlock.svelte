<!--
	PolaroidGallery: photos as tilted polaroids with a strip of Ivoire tape and an Allura
	caption, on wide Hemel stripes. The heading sits in a rounded Paper card.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { imageUrl, list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const items = $derived(list<{ image: string; caption: string }>(props.items).map((p) => ({ ...p, src: imageUrl(ctx, p.image) })).filter((p) => p.src));
	const stripes = $derived(str(props.backdrop) !== 'paper');
	const tilts = ['-rotate-2', 'rotate-[1.5deg]', '-rotate-1', 'rotate-[2.5deg]'];
</script>

<section class={cn('border-y border-bordeaux py-section-sm', stripes ? 'stripes-hemel-wide' : 'bg-paper')}>
	<Container>
		<header class="mx-auto max-w-2xl rounded-md border border-bordeaux bg-paper px-6 py-8 text-center sm:px-10">
			{#if str(props.eyebrow)}<p class="type-eyebrow text-ink-soft">{str(props.eyebrow)}</p>{/if}
			<h2 class="mt-3 font-display text-[clamp(2.4rem,1.6rem+3vw,4rem)] leading-[1.02] font-light text-bordeaux italic">{@html inline(str(props.title), { heading: true })}</h2>
			{#if str(props.intro)}<p class="mt-4 text-[0.9375rem] leading-relaxed">{@html inline(str(props.intro))}</p>{/if}
		</header>
		<ul class="mt-14 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
			{#each items as p, i (i)}
				<li class={cn('relative bg-paper p-2.5 pb-3 shadow-lift transition-transform duration-400 hover:rotate-0', tilts[i % 4])}>
					<span aria-hidden="true" class="absolute -top-3 left-1/2 h-6 w-18 -translate-x-1/2 rotate-[-3deg] bg-ivoire/85"></span>
					<img src={p.src} alt={p.caption ? `UGC-foto voor ${p.caption}` : ''} loading="lazy" class="aspect-[4/5] w-full object-cover" />
					{#if p.caption}<p class="mt-2 text-center font-script text-2xl leading-none text-bordeaux">{p.caption}</p>{/if}
				</li>
			{/each}
		</ul>
	</Container>
</section>
