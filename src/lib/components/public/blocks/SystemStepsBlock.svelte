<!-- SystemSteps: huge italic numerals as chapter markers, text beside them. "Cijfers zijn ornament." -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { pad } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'hemel') as Surface);
	const steps = $derived(list<{ title: string; body: string }>(props.steps));
</script>

<Section {surface}>
	<Container>
		<SectionHeader mark={str(props.mark)} title={str(props.title)} epigraph={str(props.epigraph)} />
		<ol class="mt-16 grid gap-14 lg:grid-cols-3 lg:gap-10">
			{#each steps as step, i (i)}
				<li class="grid grid-cols-[auto_1fr] items-start gap-6 lg:grid-cols-1">
					<span class="type-numeral" aria-hidden="true">{pad(i + 1)}.</span>
					<div class="border-t border-bordeaux pt-4">
						<h3 class="font-display text-[1.875rem] leading-tight text-bordeaux italic">{@html inline(step.title, { heading: true })}</h3>
						{#if step.body}<p class="mt-3 max-w-[26rem] text-espresso">{@html inline(step.body)}</p>{/if}
					</div>
				</li>
			{/each}
		</ol>
	</Container>
</Section>
