<!-- Chapters: "— 01 —" markers, italic titles, each under a Bordeaux hairline (brand §01 manifesto). -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { Heading } from '$lib/components/editorial';
	import { cn, pad } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const items = $derived(list<{ title: string; body: string }>(props.items));
</script>

<Section {surface}>
	<Container>
		{#if str(props.eyebrow)}<p class="type-eyebrow text-bordeaux">{str(props.eyebrow)}</p>{/if}
		{#if str(props.title)}
			<Heading text={str(props.title)} class="mt-5 max-w-[26ch] text-[clamp(1.875rem,1.4rem+2vw,2.75rem)]! leading-[1.15]!" />
		{/if}
		<div class={cn('grid gap-x-12 gap-y-12 sm:grid-cols-2', (str(props.eyebrow) || str(props.title)) && 'mt-16')}>
			{#each items as item, i (i)}
				<article class="border-t border-bordeaux pt-5">
					<p class="type-eyebrow text-bordeaux">— {pad(i + 1)} —</p>
					<h3 class="mt-3 font-display text-[1.875rem] leading-tight font-normal text-bordeaux italic">{@html inline(item.title, { heading: true })}</h3>
					{#if item.body}<p class="mt-3 max-w-[30rem] text-ink">{@html inline(item.body)}</p>{/if}
				</article>
			{/each}
		</div>
	</Container>
</Section>
