<!-- FAQ after her sales page: a sticky side column (eyebrow, H2, a line to message her), the questions in serif with a circled +. -->
<script lang="ts">
	import { Accordion, Button, Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { paragraphs } from '$lib/utils/inline';
	import { list, str, type BlockProps } from './types';

	let { props, index }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const items = $derived(list<{ q: string; a: string }>(props.items).map((x, i) => ({ id: `faq-${index}-${i}`, ...x })));
</script>

<Section {surface} id="vragen">
	<Container>
		<div class="grid items-start gap-[clamp(32px,5vw,80px)] lg:grid-cols-[.75fr_1.25fr]">
			<div class="flex flex-col gap-[18px] lg:sticky lg:top-[96px]">
				<SectionHeader eyebrow={str(props.mark)} title={str(props.title)} />
				<p class="text-ink-soft">Staat je vraag er niet bij? Stuur me gerust een berichtje.</p>
				<a href="/contact" class="self-start font-display text-2xl text-bordeaux italic">Stel je vraag →</a>
			</div>
			<div class="min-w-0">
				<Accordion {items}>
					{#snippet summary(item)}
						{@const f = item as (typeof items)[number]}
						<span class="font-display text-[clamp(21px,2vw,25px)] leading-[1.25]">{f.q}</span>
					{/snippet}
					{#snippet content(item)}
						{@const f = item as (typeof items)[number]}
						<div class="max-w-prose space-y-3">
							{#each paragraphs(f.a) as p, i (i)}<p>{@html p}</p>{/each}
						</div>
					{/snippet}
				</Accordion>
				{#if str(props.ctaLabel)}
					<div class="mt-10">
						<Button href={str(props.ctaHref) || '#aanbod'}>{str(props.ctaLabel)}</Button>
					</div>
				{/if}
			</div>
		</div>
	</Container>
</Section>
