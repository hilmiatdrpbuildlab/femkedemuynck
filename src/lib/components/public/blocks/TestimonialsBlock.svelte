<!-- Testimonials: a static stack of three pull quotes on Ivoire. Name as eyebrow. No stars, no stock avatars, nothing moves. -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'ivoire') as Surface);
	const items = $derived(list<{ quote: string; name: string; role: string }>(props.items));
</script>

<Section {surface}>
	<Container>
		<SectionHeader mark={str(props.mark)} title={str(props.title)} />
		<div class="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
			{#each items as t, i (i)}
				<figure class="flex flex-col border-t border-bordeaux pt-6">
					<blockquote class="type-epigraph flex-1 text-espresso">„{t.quote}”</blockquote>
					<figcaption class="mt-6">
						<span class="type-eyebrow text-bordeaux">{t.name}</span>
						{#if t.role}<span class="type-eyebrow text-ink-soft"> · {t.role}</span>{/if}
					</figcaption>
				</figure>
			{/each}
		</div>
	</Container>
</Section>
