<!--
	Section heading for creator blocks: pill, big italic title, intro.
	split = title left, intro right, hairline under (her "Ads die liepen" layout); center/stack = stacked.
-->
<script lang="ts">
	import { cn } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import Pill from './Pill.svelte';

	let {
		badge = '',
		eyebrow = '',
		title,
		intro = '',
		layout = 'split',
		tone = 'bordeaux',
		inverse = false,
		class: klass = ''
	}: {
		badge?: string;
		eyebrow?: string;
		title: string;
		intro?: string;
		layout?: 'split' | 'center' | 'stack';
		tone?: 'bordeaux' | 'hemel' | 'ivoire';
		inverse?: boolean;
		class?: string;
	} = $props();
	const h2 = 'font-display text-[clamp(2.6rem,1.6rem+4vw,4.5rem)] leading-[1.02] font-light italic';
</script>

{#if layout === 'split'}
	<header class={cn('flex flex-wrap items-end justify-between gap-6 border-b pb-6', inverse ? 'border-paper/40' : 'border-bordeaux', klass)}>
		<div>
			{#if badge}<Pill {tone}>{badge}</Pill>{/if}
			<h2 class={cn(h2, badge && 'mt-4', inverse ? 'text-paper' : 'text-bordeaux')}>{@html inline(title, { heading: true })}</h2>
		</div>
		{#if intro}<p class={cn('max-w-md text-[0.9375rem] leading-relaxed', inverse ? 'text-paper/90' : 'text-ink')}>{@html inline(intro)}</p>{/if}
	</header>
{:else}
	<header class={cn(layout === 'center' && 'mx-auto max-w-3xl text-center', klass)}>
		{#if badge}<Pill {tone}>{badge}</Pill>{/if}
		{#if eyebrow}<p class={cn('type-eyebrow', inverse ? 'text-hemel' : 'text-ink-soft')}>{eyebrow}</p>{/if}
		<h2 class={cn(h2, (badge || eyebrow) && 'mt-3', inverse ? 'text-paper' : 'text-bordeaux')}>{@html inline(title, { heading: true })}</h2>
		{#if intro}<p class={cn('mt-5 text-[0.9375rem] leading-relaxed', layout === 'center' && 'mx-auto max-w-2xl', inverse ? 'text-paper/90' : 'text-ink')}>{@html inline(intro)}</p>{/if}
	</header>
{/if}
