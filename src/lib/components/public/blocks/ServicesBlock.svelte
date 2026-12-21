<!--
	Services: what a brand gets. A Bordeaux panel: "always included" as Paper cards,
	extras as outlined cards, then the price line. Rates on request; nothing to buy here.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const included = $derived(list<{ title: string; body: string }>(props.included));
	const extras = $derived(list<{ title: string; body: string }>(props.extras));
</script>

<section id={str(props.anchor) || undefined} class="scroll-mt-20 bg-bordeaux py-section text-paper" data-surface="bordeaux">
	<Container>
		<CreatorHeading layout="stack" badge={str(props.badge)} tone="hemel" title={str(props.title)} inverse />

		<div class="mt-12 grid gap-10 lg:grid-cols-2">
			<div>
				<p class="type-eyebrow text-rose">{str(props.includedLabel)}</p>
				<ul class="mt-4 grid gap-3">
					{#each included as item, i (i)}
						<li class="flex items-start gap-4 rounded-md bg-paper p-6 text-espresso">
							<span aria-hidden="true" class="mt-1 flex size-6 flex-none items-center justify-center rounded-full bg-bordeaux text-xs text-paper">✓</span>
							<div>
								<h3 class="font-display text-2xl leading-tight text-bordeaux italic">{item.title}</h3>
								{#if item.body}<p class="mt-1 text-sm leading-relaxed">{item.body}</p>{/if}
							</div>
						</li>
					{/each}
				</ul>
			</div>
			<div>
				<p class="type-eyebrow text-rose">{str(props.extrasLabel)}</p>
				<ul class="mt-4 grid gap-3 sm:grid-cols-2">
					{#each extras as item, i (i)}
						<li class="rounded-md border border-paper/30 p-6">
							<h3 class="font-display text-[1.375rem] leading-tight text-paper italic">+ {item.title}</h3>
							{#if item.body}<p class="mt-1.5 text-sm leading-relaxed text-paper/85">{item.body}</p>{/if}
						</li>
					{/each}
				</ul>
			</div>
		</div>

		{#if str(props.priceTitle)}
			<div class="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-md bg-sky px-6 py-7 text-espresso sm:px-9">
				<p class="font-display text-[clamp(1.9rem,1.5rem+1.5vw,2.75rem)] leading-none text-bordeaux italic">{str(props.priceTitle)}</p>
				{#if str(props.priceBody)}<p class="max-w-xl text-sm leading-relaxed">{str(props.priceBody)}</p>{/if}
			</div>
		{/if}
	</Container>
</section>
