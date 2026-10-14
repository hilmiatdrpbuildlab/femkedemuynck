<!-- Index of letters or guides: same opening as every section, then a card grid. -->
<script lang="ts">
	import { Card, Container, Section } from '$lib/components/ui';
	import { SectionHeader } from '$lib/components/editorial';
	import type { CardItem } from '$lib/blocks/context';
	import NewsletterForm from './NewsletterForm.svelte';
	import Seo from './Seo.svelte';

	let {
		mark,
		eyebrow,
		title,
		epigraph,
		seoTitle,
		items,
		placeholderTone = 'hemel'
	}: {
		mark: string;
		eyebrow: string;
		title: string;
		epigraph: string;
		seoTitle: string;
		items: CardItem[];
		placeholderTone?: 'hemel' | 'ivoire' | 'bordeaux';
	} = $props();
</script>

<Seo title={seoTitle} description={epigraph} />

<Section density="sm" class="pt-20 sm:pt-28" animate={false}>
	<Container>
		<SectionHeader {mark} {eyebrow} {title} {epigraph} as="h1" />
		{#if items.length}
			<div class="mt-14 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
				{#each items as item (item.href)}
					<Card href={item.href} eyebrow={item.eyebrow} title={item.title} body={item.body} imageUrl={item.imageUrl} {placeholderTone} />
				{/each}
			</div>
		{:else}
			<p class="mt-14 font-display text-2xl text-ink-soft italic">Nog geen brieven. De eerste is onderweg.</p>
		{/if}
	</Container>
</Section>

<Section surface="hemel" density="sm">
	<Container>
		<div class="grid items-end gap-10 lg:grid-cols-2">
			<div>
				<p class="type-eyebrow text-bordeaux">— Brieven —</p>
				<h2 class="type-h2 mt-4">Eens per week, in je <span class="accent-roman">inbox</span>.</h2>
			</div>
			<NewsletterForm />
		</div>
	</Container>
</Section>
