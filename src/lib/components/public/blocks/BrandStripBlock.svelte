<!--
	BrandStrip: logos in a single colour (Espresso tone at 55%), generous spacing, no carousel.
	Logos keep their shape but lose their brand colours, so twelve brands read as one quiet line.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { surfaces } from '$lib/components/ui/section/Section.svelte';
	import { cn } from '$lib/utils';
	import { list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const logos = $derived(
		list<{ name: string; mediaId: string }>(props.logos)
			.map((l) => ({ name: l.name, media: ctx.media[l.mediaId] }))
			.filter((l) => l.name || l.media)
	);
	const names = $derived(list<string>(props.brands));
</script>

<section class={cn('border-y border-line-soft py-14 sm:py-16', surfaces[surface])} data-surface={surface} aria-label={str(props.label) || 'Merken'}>
	<Container>
		{#if str(props.label)}
			<div class="flex items-center gap-5 text-bordeaux">
				<span class="h-px flex-1 bg-line-soft" aria-hidden="true"></span>
				<h2 class="type-eyebrow text-center text-bordeaux not-italic">{str(props.label)}</h2>
				<span class="h-px flex-1 bg-line-soft" aria-hidden="true"></span>
			</div>
		{/if}
		{#if logos.length}
			<ul class="mt-10 grid grid-cols-3 items-center gap-x-6 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
				{#each logos as logo, i (i)}
					<li class="flex h-16 items-center justify-center sm:h-20">
						{#if logo.media}
							<img src={logo.media.url} alt={logo.name} loading="lazy" class="brand-logo h-full w-full max-w-36 object-contain" />
						{:else}
							<span class="font-sans text-base font-medium tracking-[0.18em] text-espresso uppercase opacity-55">{logo.name}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{#if names.length}
			<ul class={cn('flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-55', logos.length ? 'mt-6' : 'mt-8')}>
				{#each names as brand, i (i)}
					<li class="font-sans text-lg font-medium tracking-[0.18em] text-espresso uppercase">{brand}</li>
				{/each}
			</ul>
		{/if}
	</Container>
</section>

<style>
	/* One colour for every brand: grayscale, darkened toward Espresso, white backgrounds dissolve into Paper. */
	.brand-logo {
		filter: grayscale(1) contrast(1.15) brightness(0.55) sepia(0.25);
		mix-blend-mode: multiply;
		opacity: 0.55;
		transition: opacity 400ms var(--ease-quiet);
	}
	.brand-logo:hover {
		opacity: 0.8;
	}
</style>
