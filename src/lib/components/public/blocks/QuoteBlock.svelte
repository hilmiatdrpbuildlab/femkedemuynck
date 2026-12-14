<!-- Quote after her "Veel te ambitieus..." band: Bordeaux, centered, large Cormorant italic, Rose eyebrow and script accent. -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { cn } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'bordeaux') as Surface);
	const inverse = $derived(surface === 'bordeaux');
</script>

<Section {surface} density="none" class="py-[clamp(84px,11vw,150px)]">
	<Container>
		<figure class="mx-auto max-w-[1040px] text-center">
			{#if str(props.label)}
				<p class={cn('type-eyebrow mb-[30px] block', inverse ? 'text-rose' : 'text-bordeaux')}>{str(props.label)}</p>
			{/if}
			<blockquote class={cn('font-display text-[clamp(32px,4.8vw,66px)] leading-[1.14] italic', inverse ? 'text-paper' : 'text-bordeaux')}>
				{@html inline(str(props.quote), { heading: true })}
			</blockquote>
			{#if str(props.attribution)}
				<figcaption class={cn('mt-8 font-script text-[44px] leading-none', inverse ? 'text-rose' : 'text-bordeaux')}>{str(props.attribution)}</figcaption>
			{/if}
		</figure>
	</Container>
</Section>
