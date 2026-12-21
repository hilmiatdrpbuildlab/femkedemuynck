<!--
	CourseHero after her sales page's .hero: a full-bleed portrait on Espresso, a frosted Paper card (radius 32) on the right
	with a Bordeaux pill, the italic H1 (script accent on *word*), a serif tagline, the action and the ✦ assurances.
	The proof line sits in a small frosted card bottom-left. On mobile the card sits under the photo.
-->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import { Heading } from '$lib/components/editorial';
	import { inline } from '$lib/utils/inline';
	import { str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const media = $derived(ctx.media[str(props.portraitMediaId)]);
	const proof = $derived(str(props.proof).match(/^(\S+)\s+·?\s*(.*)$/));
	const assure = $derived(
		str(props.note)
			.split('·')
			.map((s) => s.trim())
			.filter(Boolean)
	);
</script>

<section class="relative flex flex-col overflow-hidden bg-paper md:min-h-[clamp(560px,54vw,860px)] md:flex-row md:items-center" data-surface="paper">
	<div class="relative aspect-[4/4.4] bg-espresso md:absolute md:inset-0 md:aspect-auto" aria-hidden={!media}>
		{#if media}
			<img src={media.url} alt={media.alt ?? ''} class="hero-in size-full object-cover object-[4%_40%]" loading="eager" fetchpriority="high" />
		{:else}
			<div class="stripes-sky size-full"></div>
		{/if}
	</div>

	<div class="relative z-10 mx-auto flex w-full max-w-page flex-col gap-6 px-5 py-6 md:flex-row md:items-end md:justify-between md:py-10">
		{#if proof}
			<p class="order-2 hidden w-[min(240px,100%)] flex-col gap-1 rounded-[24px] bg-paper/94 p-5 backdrop-blur-[18px] md:order-1 md:flex">
				<b class="font-display text-[38px] leading-none font-medium text-bordeaux italic tabular">{proof[1]}</b>
				<span class="text-[10.5px] leading-snug tracking-[0.18em] text-ink-soft uppercase">{proof[2]}</span>
			</p>
		{/if}

		<div class="order-1 -mt-20 flex w-full flex-col gap-4 rounded-xl bg-paper/94 p-[clamp(26px,2.8vw,42px)] shadow-[0_40px_80px_-40px_rgb(31_22_18/0.55)] backdrop-blur-[18px] md:order-2 md:mt-0 md:ml-auto md:w-[min(490px,100%)]">
			{#if str(props.eyebrow)}<span class="pill self-start">{str(props.eyebrow)}</span>{/if}
			<Heading text={str(props.title)} as="h1" role="h1" class="leading-[0.96]!" />
			{#if str(props.epigraph)}
				<p class="font-display text-[clamp(20px,1.7vw,24px)] leading-[1.25] text-espresso [&_em]:text-bordeaux">{@html inline(str(props.epigraph))}</p>
			{/if}
			{#if str(props.primaryLabel)}
				<div class="flex flex-wrap items-center gap-3">
					<Button href={str(props.primaryHref) || '#aanbod'} class="px-5 py-[15px] text-[11px]">{str(props.primaryLabel)}</Button>
				</div>
			{/if}
			{#if assure.length}
				<ul class="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[12.5px] text-ink-soft">
					{#each assure as a (a)}
						<li class="before:mr-[7px] before:align-[1px] before:text-[9px] before:text-bordeaux before:content-['✦']">{a}</li>
					{/each}
				</ul>
			{/if}
			{#if proof}
				<p class="flex items-baseline gap-3 border-t border-line-soft pt-4 md:hidden">
					<b class="font-display text-[30px] leading-none font-medium text-bordeaux italic tabular">{proof[1]}</b>
					<span class="text-[10.5px] tracking-[0.18em] text-ink-soft uppercase">{proof[2]}</span>
				</p>
			{/if}
		</div>
	</div>
</section>

<style>
	@media (prefers-reduced-motion: no-preference) {
		.hero-in {
			animation: hero-in 2.6s var(--ease-quiet) both;
		}
	}
	@keyframes hero-in {
		from {
			scale: 1.06;
		}
		to {
			scale: 1;
		}
	}
</style>
