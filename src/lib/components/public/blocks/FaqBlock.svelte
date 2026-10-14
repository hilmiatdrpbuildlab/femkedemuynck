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
		<div class="grid gap-12 lg:grid-cols-12">
			<div class="lg:col-span-4">
				<SectionHeader mark={str(props.mark)} title={str(props.title)} rule={false} />
			</div>
			<div class="lg:col-span-8">
				<Accordion {items}>
					{#snippet summary(item)}
						{@const f = item as (typeof items)[number]}
						<span class="font-display text-[1.5rem] leading-snug text-bordeaux italic">{f.q}</span>
					{/snippet}
					{#snippet content(item)}
						{@const f = item as (typeof items)[number]}
						<div class="max-w-prose space-y-3 text-ink">
							{#each paragraphs(f.a) as p, i (i)}<p>{@html p}</p>{/each}
						</div>
					{/snippet}
				</Accordion>
				{#if str(props.ctaLabel)}
					<div class="mt-12">
						<Button href={str(props.ctaHref) || '#aanbod'}>{str(props.ctaLabel)}</Button>
					</div>
				{/if}
			</div>
		</div>
	</Container>
</Section>
