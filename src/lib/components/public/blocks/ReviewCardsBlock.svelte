<!--
	ReviewCards after her "Echte resultaten": wide Sky bands behind a Paper panel (radius 40), centered heading,
	cards as her result cards: line border on Paper, every second one Ivoire, italic quote, caps name over a hairline.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import { cn } from '$lib/utils';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const items = $derived(list<{ quote: string; who: string }>(props.items).filter((q) => q.quote));
</script>

<section class="stripes-results py-section">
	<Container class="max-[700px]:px-[26px]">
		<div class="rounded-[30px] bg-paper px-[clamp(20px,4vw,56px)] py-[clamp(36px,5vw,72px)] min-[701px]:rounded-[40px]">
			<CreatorHeading layout="center" badge={str(props.badge)} title={str(props.title)} />
			<ul class="mt-[clamp(36px,4.5vw,52px)] columns-1 gap-[18px] md:columns-2 lg:columns-3">
				{#each items as q, i (i)}
					<li class="mb-[18px] break-inside-avoid">
						<figure class={cn('flex flex-col gap-3 rounded-[26px] p-[clamp(22px,2.4vw,30px)]', i % 2 ? 'bg-ivoire' : 'border border-line-soft bg-paper')}>
							<p class="text-sm tracking-[0.2em] text-bordeaux" aria-label="Vijf sterren">★★★★★</p>
							<blockquote class="font-display text-[1.375rem] leading-snug text-espresso italic">“{q.quote}”</blockquote>
							{#if q.who}
								<figcaption class="mt-1 border-t border-bordeaux/14 pt-4 text-[10px] tracking-[0.2em] text-bordeaux uppercase">{q.who}</figcaption>
							{/if}
						</figure>
					</li>
				{/each}
			</ul>
		</div>
	</Container>
</section>
