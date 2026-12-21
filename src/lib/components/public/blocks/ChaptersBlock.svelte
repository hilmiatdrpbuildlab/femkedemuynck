<!--
	Chapters after her sales page: a centered head-block, then numbered rows as in her "Herkenbaar?" list
	(Hemel italic numeral, serif line, hairline above) in two columns, or her module cards when there are titles and bodies.
-->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { cn, pad } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const items = $derived(list<{ title: string; body: string }>(props.items));
	const hasHead = $derived(!!(str(props.eyebrow) || str(props.title)));
</script>

<Section {surface}>
	<Container>
		{#if hasHead}
			<SectionHeader eyebrow={str(props.eyebrow)} title={str(props.title)} align="center" />
		{/if}
		<div class={cn('grid gap-[18px] sm:grid-cols-2', hasHead && 'mt-[clamp(36px,4.5vw,52px)]')}>
			{#each items as item, i (i)}
				<article
					class={cn(
						'flex flex-col gap-3 rounded-[26px] p-[clamp(22px,2.4vw,30px)]',
						i % 2 === 1 ? (surface === 'ivoire' ? 'bg-cream' : 'bg-ivoire') : 'border border-line-soft bg-paper'
					)}
				>
					<span class="font-display text-[clamp(44px,4vw,60px)] leading-[0.85] font-light text-hemel italic" aria-hidden="true">{pad(i + 1)}</span>
					<h3 class="font-display text-[clamp(23px,2.2vw,30px)] leading-[1.2] font-normal text-bordeaux italic">{@html inline(item.title, { heading: true })}</h3>
					{#if item.body}<p class="max-w-[34rem] text-[15.5px] text-ink-soft">{@html inline(item.body)}</p>{/if}
				</article>
			{/each}
		</div>
	</Container>
</Section>
