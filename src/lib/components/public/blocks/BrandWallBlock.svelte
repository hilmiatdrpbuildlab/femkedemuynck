<!--
	BrandWall: featured brands as large colour tiles (Ivoire, Hemel, Paper) that turn over on
	hover or tap to show what we made; then every brand as a round logo with niche filters.
-->
<script lang="ts">
	import { NICHES } from '$lib/blocks/schema-creator';
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import { imageUrl, list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	let niche = $state('all');
	let flipped = $state<number | null>(null);

	const featured = $derived(list<{ name: string; note: string; logo: string }>(props.featured).map((b) => ({ ...b, src: imageUrl(ctx, b.logo) })));
	const brands = $derived(list<{ name: string; niche: string; logo: string }>(props.brands).map((b) => ({ ...b, src: imageUrl(ctx, b.logo) })));
	const present = $derived(NICHES.filter((n) => brands.some((b) => b.niche === n.value)));
	const shown = $derived(niche === 'all' ? brands : brands.filter((b) => b.niche === niche));
	const tileTones = ['bg-ivoire', 'bg-hemel', 'bg-paper'];
	const chip = (on: boolean) =>
		cn(
			'inline-flex min-h-10 cursor-pointer items-center rounded-full border border-bordeaux px-4.5 text-[0.6875rem] tracking-[0.18em] uppercase transition-colors duration-400',
			on ? 'bg-bordeaux text-paper' : 'text-bordeaux hover:bg-bordeaux/8'
		);
</script>

<section id={str(props.anchor) || undefined} class="scroll-mt-24 py-section-sm">
	<Container>
		<CreatorHeading layout="center" eyebrow={str(props.eyebrow)} title={str(props.title)} intro={str(props.intro)} />

		{#if featured.length}
			<ul class="mt-12 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
				{#each featured as b, i (i)}
					<li>
						<button
							type="button"
							class={cn('group relative flex aspect-[3/2] w-full cursor-pointer items-center justify-center overflow-hidden rounded-md border border-bordeaux p-6', tileTones[i % 3])}
							aria-label="{b.name}: {b.note}"
							onclick={() => (flipped = flipped === i ? null : i)}
						>
							<span class={cn('transition-opacity duration-400 group-hover:opacity-0', flipped === i && 'opacity-0')}>
								{#if b.src}<img src={b.src} alt="" loading="lazy" class="max-h-16 max-w-[80%] mx-auto object-contain" />{:else}<span class="font-display text-3xl text-bordeaux italic">{b.name}</span>{/if}
							</span>
							<span
								class={cn(
									'absolute inset-0 flex flex-col items-center justify-center gap-2 bg-bordeaux p-5 text-center text-paper opacity-0 transition-opacity duration-400 group-hover:opacity-100',
									flipped === i && 'opacity-100'
								)}
							>
								<span class="font-display text-2xl italic">{b.name}</span>
								<span class="text-[0.6875rem] leading-normal tracking-[0.16em] text-hemel uppercase">{b.note}</span>
							</span>
						</button>
					</li>
				{/each}
			</ul>
		{/if}

		{#if brands.length}
			<div class="mt-12 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter op niche">
				<button type="button" class={chip(niche === 'all')} aria-pressed={niche === 'all'} onclick={() => (niche = 'all')}>Alles</button>
				{#each present as n (n.value)}
					<button type="button" class={chip(niche === n.value)} aria-pressed={niche === n.value} onclick={() => (niche = n.value)}>{n.label}</button>
				{/each}
			</div>
			<ul class="mt-9 grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-6">
				{#each shown as b (b.name)}
					<li class="flex flex-col items-center text-center">
						<span class="flex size-24 items-center justify-center overflow-hidden rounded-full border border-bordeaux bg-paper p-3.5">
							{#if b.src}
								<img src={b.src} alt="" loading="lazy" class="max-h-full max-w-full object-contain" />
							{:else}
								<span class="font-display text-lg leading-tight text-bordeaux italic">{b.name}</span>
							{/if}
						</span>
						<span class="mt-2.5 text-[0.625rem] tracking-[0.18em] text-ink-soft uppercase">{b.name}</span>
					</li>
				{/each}
			</ul>
		{/if}
	</Container>
</section>
