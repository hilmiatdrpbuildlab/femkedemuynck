<!-- Quote: large italic, Dutch quotation marks („…”). Ivoire on Bordeaux, or Bordeaux on Ivoire. -->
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

<Section {surface} density="sm">
	<Container>
		<figure class="mx-auto max-w-4xl">
			<blockquote
				class={cn(
					'font-display text-[clamp(1.875rem,1.4rem+2vw,3rem)] leading-[1.18] font-light italic',
					inverse ? 'text-ivoire' : 'text-bordeaux'
				)}
			>
				<span class="-ml-[0.4em]">„</span>{@html inline(str(props.quote), { heading: true })}”
			</blockquote>
			{#if str(props.attribution) || str(props.label)}
				<figcaption class={cn('mt-10 flex items-center justify-between gap-6 border-t pt-5', inverse ? 'border-ivoire/40' : 'border-line')}>
					<span class={cn('type-eyebrow', inverse ? 'text-ivoire/80' : 'text-bordeaux')}>{str(props.label)}</span>
					{#if str(props.attribution)}
						<span class={cn('font-display text-2xl italic', inverse ? 'text-ivoire' : 'text-bordeaux')}>— {str(props.attribution)}</span>
					{/if}
				</figcaption>
			{/if}
		</figure>
	</Container>
</Section>
