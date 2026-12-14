<!-- FitList after her "Even checken": a Sky "yes" card and an outlined "no" card (radius 30), round ticks, hairline rows. -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const cols = $derived([
		{ title: str(props.yesTitle), items: list<string>(props.yes), yes: true },
		{ title: str(props.noTitle), items: list<string>(props.no), yes: false }
	]);
</script>

<Section {surface}>
	<Container>
		<SectionHeader eyebrow={str(props.mark)} title={str(props.title)} epigraph={str(props.epigraph)} align="center" />
		<div class="mt-[clamp(36px,4.5vw,52px)] grid gap-[18px] md:grid-cols-2">
			{#each cols as col (col.yes)}
				<div class={['min-w-0 rounded-lg p-[clamp(26px,3.6vw,44px)]', col.yes ? 'bg-sky' : 'border border-line-soft']}>
					<h3 class="mb-5 font-display text-[clamp(30px,3vw,38px)] leading-[1.02] text-bordeaux italic">{col.title}</h3>
					<ul class="flex flex-col">
						{#each col.items as item, i (i)}
							<li class="grid grid-cols-[28px_1fr] items-start gap-3.5 border-t border-bordeaux/14 py-3 first:border-t-0 first:pt-0">
								<span
									class={[
										'grid size-7 place-items-center rounded-full text-xs',
										col.yes ? 'bg-bordeaux text-paper' : 'border border-bordeaux text-bordeaux'
									]}
									aria-hidden="true">{col.yes ? '✓' : '✕'}</span
								>
								<span>{item}</span>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</Container>
</Section>
