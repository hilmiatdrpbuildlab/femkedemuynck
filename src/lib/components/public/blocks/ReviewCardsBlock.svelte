<!-- ReviewCards: client feedback on Hemel, rounded Paper cards, five Bordeaux stars, italic quote. -->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const items = $derived(list<{ quote: string; who: string }>(props.items).filter((q) => q.quote));
</script>

<section class="bg-hemel py-section-sm">
	<Container>
		<CreatorHeading layout="center" badge={str(props.badge)} title={str(props.title)} />
		<ul class="mt-12 columns-1 gap-3.5 md:columns-2 lg:columns-3">
			{#each items as q, i (i)}
				<li class="mb-3.5 break-inside-avoid">
					<figure class="rounded-md bg-paper p-6">
						<p class="tracking-[0.2em] text-bordeaux" aria-label="Vijf sterren">★★★★★</p>
						<blockquote class="mt-3 font-display text-[1.375rem] leading-snug text-espresso italic">“{q.quote}”</blockquote>
						{#if q.who}<figcaption class="mt-4 text-[0.6875rem] tracking-[0.2em] text-bordeaux uppercase">{q.who}</figcaption>{/if}
					</figure>
				</li>
			{/each}
		</ul>
	</Container>
</section>
