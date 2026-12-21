<!-- Testimonials as her result cards: three cards (radius 26, line border, the middle one Ivoire), italic quote, name and context over a hairline. -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { cn } from '$lib/utils';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const items = $derived(list<{ quote: string; name: string; role: string }>(props.items));
</script>

<Section {surface}>
	<Container>
		<SectionHeader eyebrow={str(props.mark)} title={str(props.title)} align="center" />
		<div class="mt-[clamp(36px,4.5vw,52px)] grid gap-[18px] md:grid-cols-3">
			{#each items as t, i (i)}
				<figure class={cn('flex flex-col gap-3 rounded-[26px] p-[clamp(22px,2.4vw,30px)]', i % 2 ? 'bg-ivoire' : 'border border-line-soft bg-paper')}>
					<blockquote class="flex-1 font-display text-[clamp(20px,1.8vw,23px)] leading-[1.32] text-espresso italic">„{t.quote}”</blockquote>
					<figcaption class="mt-auto border-t border-bordeaux/14 pt-4">
						<span class="block text-sm font-semibold">{t.name}</span>
						{#if t.role}<span class="block text-[10px] tracking-[0.2em] text-bordeaux uppercase">{t.role}</span>{/if}
					</figcaption>
				</figure>
			{/each}
		</div>
	</Container>
</Section>
