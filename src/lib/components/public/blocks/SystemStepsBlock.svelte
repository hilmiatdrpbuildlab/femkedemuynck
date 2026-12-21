<!-- SystemSteps after her "Zo werkt het": Ivoire section, head-block, numbered steps in Paper cards with a Hemel italic numeral. -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { pad } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const raw = $derived(str(props.surface) || 'ivoire');
	// her "how it works" section sits on Ivoire; the old Hemel default maps there
	const surface = $derived((raw === 'hemel' ? 'ivoire' : raw) as Surface);
	const steps = $derived(list<{ title: string; body: string }>(props.steps));
</script>

<Section {surface}>
	<Container>
		<SectionHeader eyebrow={str(props.mark)} title={str(props.title)} epigraph={str(props.epigraph)} align="center" />
		<ol class={['mt-[clamp(36px,4.5vw,52px)] grid gap-[18px]', steps.length === 4 ? 'md:grid-cols-2 xl:grid-cols-4' : 'lg:grid-cols-3']}>
			{#each steps as step, i (i)}
				<li class="flex flex-col gap-3 rounded-[26px] bg-paper p-[clamp(22px,2.4vw,30px)]">
					<span class="font-display text-[clamp(52px,5vw,72px)] leading-[0.85] font-light text-hemel italic" aria-hidden="true">{pad(i + 1)}</span>
					<h3 class="font-display text-[clamp(24px,2.2vw,30px)] leading-tight text-bordeaux italic">{@html inline(step.title, { heading: true })}</h3>
					{#if step.body}<p class="text-[15px] text-ink-soft">{@html inline(step.body)}</p>{/if}
				</li>
			{/each}
		</ol>
	</Container>
</Section>
