<!-- FitList: "Is dit (niet) voor jou?" Two columns split by a vertical hairline; ◆ yes, ◇ no. Honest. -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
</script>

<Section {surface}>
	<Container>
		<SectionHeader mark={str(props.mark)} title={str(props.title)} epigraph={str(props.epigraph)} />
		<div class="mt-14 grid gap-12 md:grid-cols-2 md:gap-0">
			<div class="md:pr-12">
				<h3 class="type-h3 italic">{str(props.yesTitle)}</h3>
				<ul class="mt-6 border-t border-line-soft">
					{#each list<string>(props.yes) as item, i (i)}
						<li class="flex gap-4 border-b border-line-soft py-4">
							<span class="mt-0.5 text-bordeaux" aria-hidden="true">◆</span>
							<span>{item}</span>
						</li>
					{/each}
				</ul>
			</div>
			<div class="md:border-l md:border-line md:pl-12">
				<h3 class="type-h3 italic">{str(props.noTitle)}</h3>
				<ul class="mt-6 border-t border-line-soft">
					{#each list<string>(props.no) as item, i (i)}
						<li class="flex gap-4 border-b border-line-soft py-4 text-ink-soft">
							<span class="mt-0.5 text-bordeaux" aria-hidden="true">◇</span>
							<span>{item}</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</Container>
</Section>
