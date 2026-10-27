<!--
	Pillars: content pillars as an accordion of rounded rows. Open shows the story, a line for
	brands, example videos and pill tags for the brands that fit. One open at a time.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import { list, str, type BlockProps } from './types';

	type Pillar = { title: string; body: string; why: string; examples: string[]; fit: string[] };
	let { props, id }: BlockProps = $props();
	const items = $derived(list<Pillar>(props.items));
	let open = $state<number | null>(0);
	const tones = ['bg-ivoire', 'bg-hemel', 'bg-paper', 'bg-ivoire'];
</script>

<section class="py-section-sm">
	<Container>
		<CreatorHeading badge={str(props.badge)} title={str(props.title)} intro={str(props.intro)} />
		<ul class="mt-10 space-y-3">
			{#each items as p, i (i)}
				<li class={cn('overflow-hidden rounded-md border border-bordeaux', tones[i % 4])}>
					<h3 class="m-0">
						<button
							type="button"
							id="{id}-h-{i}"
							aria-expanded={open === i}
							aria-controls="{id}-p-{i}"
							class="flex w-full cursor-pointer items-center gap-5 px-5 py-5 text-left sm:px-7"
							onclick={() => (open = open === i ? null : i)}
						>
							<span class="text-[0.6875rem] tracking-[0.2em] text-bordeaux">0{i + 1}</span>
							<span class="flex-1 font-display text-[clamp(1.6rem,1.3rem+1vw,2.25rem)] leading-tight text-bordeaux italic">{p.title}</span>
							<span aria-hidden="true" class={cn('font-display text-3xl text-bordeaux transition-transform duration-400', open === i && 'rotate-45')}>+</span>
						</button>
					</h3>
					<div id="{id}-p-{i}" role="region" aria-labelledby="{id}-h-{i}" hidden={open !== i} class="border-t border-bordeaux/30 px-5 pt-5 pb-7 sm:px-7">
						<div class="grid gap-8 md:grid-cols-2">
							<div>
								<p class="text-[0.9375rem] leading-[1.75]">{p.body}</p>
								{#if p.why}<p class="mt-4 font-display text-xl text-bordeaux italic">{p.why}</p>{/if}
							</div>
							<div>
								{#if p.examples?.length}
									<p class="type-eyebrow text-ink-soft">Voorbeelden</p>
									<ul class="mt-2 space-y-2">
										{#each p.examples as ex, j (j)}<li class="rounded-sm bg-paper/80 px-3.5 py-2.5 text-sm">▶ {ex}</li>{/each}
									</ul>
								{/if}
								{#if p.fit?.length}
									<p class="type-eyebrow mt-5 text-ink-soft">Past bij</p>
									<ul class="mt-2 flex flex-wrap gap-2">
										{#each p.fit as f, j (j)}<li class="rounded-full border border-bordeaux px-3 py-1 text-xs text-bordeaux">{f}</li>{/each}
									</ul>
								{/if}
							</div>
						</div>
					</div>
				</li>
			{/each}
		</ul>
		{#if str(props.footnote)}<p class="mt-8 font-display text-xl text-espresso italic">{str(props.footnote)}</p>{/if}
	</Container>
</section>
