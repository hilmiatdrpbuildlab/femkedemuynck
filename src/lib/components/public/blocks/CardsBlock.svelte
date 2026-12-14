<script lang="ts">
	import { Card, Container, Link, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { Heading } from '$lib/components/editorial';
	import type { CardItem } from '$lib/blocks/context';
	import { list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const items = $derived<CardItem[]>(
		str(props.source) === 'gidsen' ? ctx.guides : str(props.source) === 'manual' ? list<CardItem>(props.items) : ctx.letters
	);
</script>

<Section {surface}>
	<Container>
		<div class="flex flex-col gap-6 border-b border-line-soft pb-6 sm:flex-row sm:items-end sm:justify-between">
			<div>
				{#if str(props.eyebrow)}<p class="type-eyebrow text-bordeaux">{str(props.eyebrow)}</p>{/if}
				{#if str(props.title)}<Heading text={str(props.title)} class="mt-4 max-w-[20ch]" />{/if}
			</div>
			{#if str(props.linkLabel)}
				<Link href={str(props.linkHref) || '#'} class="type-eyebrow shrink-0">{str(props.linkLabel)}</Link>
			{/if}
		</div>
		{#if items.length}
			<div class="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
				{#each items as item, i (i)}
					<Card
						href={item.href || undefined}
						eyebrow={item.eyebrow}
						title={item.title}
						body={item.body}
						imageUrl={item.imageUrl}
						placeholderTone={surface === 'hemel' ? 'ivoire' : 'hemel'}
					/>
				{/each}
			</div>
		{:else}
			<p class="mt-12 font-display text-xl text-ink-soft italic">Nog niets hier. Binnenkort.</p>
		{/if}
	</Container>
</Section>
