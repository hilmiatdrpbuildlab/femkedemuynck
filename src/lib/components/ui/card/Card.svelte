<!--
	Card: no shadow, no border box. Image, then a hairline, eyebrow, italic H3, two lines of body.
	Hover: the image eases to scale 1.02 over 1.2s, nothing else.
-->
<script lang="ts">
	import Stripes from '../stripes/Stripes.svelte';
	import { cn } from '$lib/utils';
	import { inline } from '$lib/utils/inline';

	let {
		href,
		eyebrow,
		title,
		body,
		imageUrl,
		imageAlt = '',
		placeholderTone = 'hemel',
		class: klass = ''
	}: {
		href?: string;
		eyebrow?: string;
		title: string;
		body?: string;
		imageUrl?: string | null;
		imageAlt?: string;
		placeholderTone?: 'hemel' | 'ivoire' | 'bordeaux';
		class?: string;
	} = $props();
</script>

<svelte:element this={href ? 'a' : 'article'} {href} class={cn('group flex flex-col', klass)}>
	<div class="aspect-[4/3] overflow-hidden">
		{#if imageUrl}
			<img
				src={imageUrl}
				alt={imageAlt}
				loading="lazy"
				class="size-full object-cover transition-transform duration-[1200ms] ease-quiet group-hover:scale-[1.02]"
			/>
		{:else}
			<Stripes
				tone={placeholderTone === 'hemel' ? 'hemel-diagonal' : placeholderTone}
				class="size-full transition-transform duration-[1200ms] ease-quiet group-hover:scale-[1.02]"
				aria-hidden="true"
			/>
		{/if}
	</div>
	<hr class="mt-5 h-px border-0 bg-line" />
	{#if eyebrow}<p class="type-eyebrow mt-4 text-bordeaux">{eyebrow}</p>{/if}
	<h3 class="mt-2 font-display text-[1.625rem] leading-[1.15] font-normal text-bordeaux italic">{@html inline(title, { heading: true })}</h3>
	{#if body}<p class="mt-2 line-clamp-2 text-ink-soft">{@html inline(body)}</p>{/if}
</svelte:element>
