<!--
	ArchHero: Femke's 2026 opening. Wide Hemel stripes, a portrait in an arch with a Paper rim,
	her name in huge Cormorant italic across it, sparkles, side notes, then the tagline with one
	Allura word, two pill buttons and a Bordeaux stats bar.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import Pill from '../creator/Pill.svelte';
	import Sparkle from '../creator/Sparkle.svelte';
	import { imageUrl, list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const portrait = $derived(imageUrl(ctx, props.portrait));
	const stats = $derived(list<{ value: string; label: string }>(props.stats).filter((s) => s.value));
	const btn = 'inline-flex min-h-12 items-center rounded-full px-6 text-[0.6875rem] font-medium tracking-[0.2em] uppercase transition-colors duration-400';
</script>

<section class="relative" aria-label="{str(props.nameTop)} {str(props.nameBottom)}">
	<div class="stripes-hero border-b border-bordeaux/0 pt-8 sm:pt-10">
		<Container class="relative">
			<div class="flex flex-wrap items-start justify-between gap-3">
				{#if str(props.badgeLeft)}<Pill>{str(props.badgeLeft)}</Pill>{/if}
				{#if str(props.badgeRight)}<Pill tone="outline-paper" class="hidden sm:inline-flex">{str(props.badgeRight)}</Pill>{/if}
			</div>

			<div class="relative mt-6 pb-20 sm:pb-24">
				<Sparkle size={44} class="absolute top-[8%] left-[12%] hidden sm:block" />
				<Sparkle size={30} outline delay={1.4} class="absolute top-[4%] right-[6%]" />
				<Sparkle size={22} delay={0.8} class="absolute top-[14%] right-[16%] hidden sm:block" />

				<div class="relative mx-auto aspect-[4/5] w-[min(560px,86%)] overflow-hidden rounded-arch border border-bordeaux bg-ivoire outline-[10px] outline-paper outline-solid">
					{#if portrait}
						<img src={portrait} alt="{str(props.nameTop)} {str(props.nameBottom)}" class="absolute inset-0 h-full w-full origin-bottom scale-[1.08] object-cover object-[50%_20%]" fetchpriority="high" />
					{:else}
						<div class="stripes-hemel h-full w-full"></div>
					{/if}
				</div>

				<h1
					class="pointer-events-none absolute inset-x-0 top-[56%] m-0 text-center font-display text-[clamp(3.6rem,13vw,12.5rem)] leading-[0.84] font-normal tracking-[-0.02em] text-bordeaux italic"
				>
					{str(props.nameTop)}<br />{str(props.nameBottom)}
				</h1>

				{#if str(props.sideLeft)}
					<p class="absolute bottom-[22%] left-0 hidden max-w-52 text-[0.6875rem] leading-[1.8] tracking-[0.2em] text-ink uppercase lg:block">{str(props.sideLeft)}</p>
				{/if}
				{#if str(props.sideRight)}
					<p class="absolute right-0 bottom-[22%] hidden max-w-52 text-right text-[0.6875rem] leading-[1.8] tracking-[0.2em] text-ink uppercase lg:block">{str(props.sideRight)}</p>
				{/if}
			</div>
		</Container>
	</div>

	<Container class="pb-16 text-center sm:pb-20">
		<div aria-hidden="true" class="-mt-1.5 flex items-center justify-center gap-3.5">
			<span class="h-px w-20 bg-hemel"></span><span class="size-2.5 rotate-45 bg-hemel"></span><span class="h-px w-20 bg-hemel"></span>
		</div>
		{#if str(props.sideLeft) || str(props.sideRight)}
			<p class="mt-5 text-[0.6875rem] tracking-[0.2em] text-ink-soft uppercase lg:hidden">{[str(props.sideLeft), str(props.sideRight)].filter(Boolean).join(' · ')}</p>
		{/if}
		<p class="mx-auto mt-5 max-w-3xl font-display text-[clamp(1.6rem,1.2rem+1.8vw,2.4rem)] leading-[1.2] text-espresso italic">
			{str(props.taglineBefore)}
			{#if str(props.scriptWord)}<span class="font-script text-[1.25em] text-bordeaux not-italic">{str(props.scriptWord)}</span>{/if}
			{str(props.taglineAfter)}
		</p>
		<div class="mt-7 flex flex-wrap justify-center gap-2.5">
			{#if str(props.primaryLabel)}
				<a href={str(props.primaryHref) || '#'} class="{btn} bg-bordeaux text-paper hover:bg-bordeaux-deep">{str(props.primaryLabel)}</a>
			{/if}
			{#if str(props.secondaryLabel)}
				<a href={str(props.secondaryHref) || '#'} class="{btn} border border-bordeaux bg-paper text-bordeaux hover:bg-bordeaux hover:text-paper">{str(props.secondaryLabel)} ↗</a>
			{/if}
		</div>

		{#if stats.length}
			<dl class="mt-11 grid grid-cols-2 rounded-md md:grid-cols-[repeat(auto-fit,minmax(150px,1fr))] bg-bordeaux p-2">
				{#each stats as s, i (i)}
					<div class="flex flex-col-reverse px-3 py-6">
						<dt class="mt-2 text-[0.6875rem] leading-normal tracking-[0.18em] text-hemel uppercase">{s.label}</dt>
						<dd class="font-display text-[clamp(2.4rem,1.8rem+2.4vw,3.6rem)] leading-none text-paper italic tabular">{s.value}</dd>
					</div>
				{/each}
			</dl>
		{/if}
	</Container>
</section>
