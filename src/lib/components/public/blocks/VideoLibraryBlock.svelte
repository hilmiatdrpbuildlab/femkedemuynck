<!--
	VideoLibrary: every UGC video as a polaroid, filtered by niche and style with pill chips.
	Newest first; the first N show until "Toon alle video's". Nothing autoplays: a click opens
	the lightbox. Videos from the last ~60 days carry a small "Nieuw" pill.
-->
<script lang="ts">
	import { NICHES, STYLES } from '$lib/blocks/schema-creator';
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import PlayButton from '../creator/PlayButton.svelte';
	import { play } from '../creator/lightbox.svelte';
	import { imageUrl, list, str, type BlockProps } from './types';

	type Item = { brand: string; niche: string; styles: string; date: string; videoUrl: string; poster: string };
	let { props, ctx }: BlockProps = $props();

	let niche = $state('all');
	let style = $state('all');
	let showAll = $state(false);

	const nicheLabel = Object.fromEntries(NICHES.map((n) => [n.value, n.label]));
	const styleLabel = Object.fromEntries(STYLES.map((s) => [s.value, s.label]));
	const monthFmt = new Intl.DateTimeFormat('nl-BE', { month: 'short', year: 'numeric' });

	const all = $derived(
		list<Item>(props.items)
			.map((v) => ({ ...v, styleList: str(v.styles).split(',').map((s) => s.trim()).filter(Boolean), posterUrl: imageUrl(ctx, v.poster) }))
			.sort((a, b) => str(b.date).localeCompare(str(a.date)))
	);
	const newest = $derived(all[0]?.date ? Date.parse(all[0].date) : 0);
	const filtered = $derived(all.filter((v) => (niche === 'all' || v.niche === niche) && (style === 'all' || v.styleList.includes(style))));
	const initial = $derived(Math.max(1, Number(str(props.initial)) || 15));
	const shown = $derived(showAll ? filtered : filtered.slice(0, initial));
	const tilts = ['-rotate-1', 'rotate-[0.8deg]', '-rotate-[0.6deg]', 'rotate-1', '-rotate-[1.2deg]'];

	const chip = (on: boolean) =>
		cn(
			'inline-flex min-h-10 cursor-pointer items-center rounded-full border border-bordeaux px-4.5 text-[0.6875rem] tracking-[0.18em] uppercase transition-colors duration-400',
			on ? 'bg-bordeaux text-paper' : 'bg-transparent text-bordeaux hover:bg-bordeaux/8'
		);
	const month = (d: string) => {
		const t = Date.parse(d);
		return Number.isNaN(t) ? '' : monthFmt.format(t);
	};
	const isNew = (d: string) => !!newest && newest - Date.parse(d) < 60 * 864e5;
</script>

<section id={str(props.anchor) || undefined} class="scroll-mt-24 border-t border-bordeaux bg-ivoire py-section-sm">
	<Container>
		<CreatorHeading badge={str(props.badge)} tone="hemel" title={str(props.title)} intro={str(props.intro)} class="border-0 pb-0" />

		<div class="mt-9 rounded-md border border-bordeaux bg-paper p-5 sm:p-6">
			<fieldset>
				<legend class="type-eyebrow text-ink-soft">Niche</legend>
				<div class="mt-3 flex flex-wrap gap-2">
					<button type="button" class={chip(niche === 'all')} aria-pressed={niche === 'all'} onclick={() => (niche = 'all')}>Alles</button>
					{#each NICHES as n (n.value)}
						<button type="button" class={chip(niche === n.value)} aria-pressed={niche === n.value} onclick={() => (niche = n.value)}>{n.label}</button>
					{/each}
				</div>
			</fieldset>
			<fieldset class="mt-5 border-t border-line-soft pt-5">
				<legend class="type-eyebrow float-left mb-3 w-full text-ink-soft">Stijl</legend>
				<div class="clear-both flex flex-wrap gap-2">
					<button type="button" class={chip(style === 'all')} aria-pressed={style === 'all'} onclick={() => (style = 'all')}>Alle stijlen</button>
					{#each STYLES as s (s.value)}
						<button type="button" class={chip(style === s.value)} aria-pressed={style === s.value} onclick={() => (style = s.value)}>{s.label}</button>
					{/each}
				</div>
			</fieldset>
		</div>

		<p class="mt-8 font-display text-2xl text-bordeaux italic" aria-live="polite">{filtered.length} video’s</p>

		{#if filtered.length}
			<ul class="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
				{#each shown as v, i (v.videoUrl || i)}
					<li class={cn('flex flex-col bg-paper p-2 pb-3.5 shadow-lift transition-transform duration-400 hover:rotate-0', tilts[i % 5])}>
						<button
							type="button"
							class="group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden bg-ivoire"
							aria-label="Speel video af: {v.brand}"
							onclick={() => v.videoUrl && play({ title: v.brand, videoUrl: v.videoUrl, poster: v.posterUrl })}
						>
							{#if v.posterUrl}<img src={v.posterUrl} alt="" loading="lazy" class="h-full w-full object-cover" />{/if}
							<PlayButton />
						</button>
						<p class="mt-3 px-1 text-[0.6875rem] font-medium tracking-[0.2em] text-espresso uppercase">{v.brand}</p>
						<p class="mt-1 px-1 text-[0.625rem] leading-snug tracking-[0.14em] text-ink-soft uppercase">
							{[nicheLabel[v.niche], ...v.styleList.map((s) => styleLabel[s])].filter(Boolean).join(' · ')}
						</p>
						<p class="mt-auto flex items-center gap-2 px-1 pt-2 text-xs text-ink-soft">
							{month(v.date)}
							{#if isNew(v.date)}<span class="rounded-full bg-bordeaux px-2 py-0.5 text-[0.5625rem] tracking-[0.14em] text-paper uppercase">Nieuw</span>{/if}
						</p>
					</li>
				{/each}
			</ul>
			{#if filtered.length > shown.length}
				<div class="mt-12 text-center">
					<button
						type="button"
						class="inline-flex min-h-12 cursor-pointer items-center rounded-full bg-bordeaux px-7 text-[0.6875rem] tracking-[0.2em] text-paper uppercase transition-colors duration-400 hover:bg-bordeaux-deep"
						onclick={() => (showAll = true)}>Toon alle {filtered.length} video’s</button
					>
				</div>
			{/if}
		{:else}
			<div class="mt-6 rounded-md border border-dashed border-bordeaux p-10 text-center">
				<p class="font-display text-3xl text-bordeaux italic">Nog niet in mijn portfolio, maar ik maak hem graag</p>
				<p class="mt-3 text-sm">Stuur me je briefing en ik vertel je hoe ik het zou aanpakken.</p>
			</div>
		{/if}
	</Container>
</section>
