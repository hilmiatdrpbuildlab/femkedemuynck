<!--
	Hero, after the brand book's website example (§09): italic 300 H1 on Paper, epigraph,
	one primary button + one outline, portrait in a Hemel-striped frame on an Ivoire panel,
	and the "est. MMXXVI" seal. No search bar, no floating badges, no autoplay.
-->
<script lang="ts">
	import { Button } from '$lib/components/ui';
	import { StripedFrame } from '$lib/components/editorial';
	import { inline } from '$lib/utils/inline';
	import { str, bool, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const media = $derived(ctx.media[str(props.portraitMediaId)]);
</script>

<section class="grid border-b border-line-soft lg:grid-cols-[1.05fr_1fr]" data-surface="paper">
	<div class="flex flex-col justify-center px-gutter py-16 sm:py-20 lg:py-28 lg:pr-12 lg:pl-[max(var(--spacing-gutter),calc((100vw_-_var(--container-page))/2_+_var(--spacing-gutter)))]">
		{#if str(props.eyebrow)}
			<p class="type-eyebrow flex items-center gap-3 text-bordeaux">
				<span class="h-px w-8 bg-current" aria-hidden="true"></span>{str(props.eyebrow)}
			</p>
		{/if}
		<h1 class="type-h1 mt-7 max-w-[12ch]">
			<span class="block">{@html inline(str(props.title), { heading: true })}</span>
			{#if str(props.scriptWord)}
				<span class="block">
					<span class="relative -ml-1 inline-block font-script text-[1.08em] leading-none font-normal not-italic">{str(props.scriptWord)}</span>
					{@html inline(str(props.scriptTail), { heading: true })}
				</span>
			{/if}
		</h1>
		{#if str(props.lede)}
			<p class="type-epigraph mt-7 max-w-[26rem] text-ink">{@html inline(str(props.lede))}</p>
		{/if}
		{#if str(props.primaryLabel) || str(props.secondaryLabel)}
			<div class="mt-10 flex flex-wrap gap-4">
				{#if str(props.primaryLabel)}
					<Button href={str(props.primaryHref) || '#'}>{str(props.primaryLabel)}</Button>
				{/if}
				{#if str(props.secondaryLabel)}
					<Button variant="secondary" href={str(props.secondaryHref) || '#'}>{str(props.secondaryLabel)}</Button>
				{/if}
			</div>
		{/if}
	</div>

	<div class="relative flex items-center justify-center bg-ivoire px-gutter py-14 lg:py-20">
		<StripedFrame
			src={media?.url}
			alt={media?.alt}
			label={str(props.portraitLabel) || 'Portret · 4:5'}
			class="w-[min(100%,24rem)]"
		/>
		{#if bool(props.stamp)}
			<div
				class="absolute top-8 right-6 flex size-24 flex-col items-center justify-center rounded-full bg-bordeaux text-ivoire ring-1 ring-bordeaux ring-offset-4 ring-offset-ivoire sm:size-28 lg:top-12 lg:right-10"
				aria-label="Opgericht MMXXVI"
				role="img"
			>
				<span class="font-display text-[1.75rem] leading-none italic">est.</span>
				<span class="type-eyebrow mt-1 text-[0.5625rem] tracking-[0.3em]">MMXXVI</span>
			</div>
		{/if}
	</div>
</section>
