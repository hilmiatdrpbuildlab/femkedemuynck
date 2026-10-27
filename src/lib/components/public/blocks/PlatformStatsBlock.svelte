<!--
	PlatformStats: one tab per platform (pill tabs, real tablist semantics). Each panel: a
	Bordeaux header with the big follower number, key numbers as colour tiles, audience bars.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import { list, pairs, str, type BlockProps } from './types';

	type Platform = { name: string; handle: string; href: string; headline: string; headlineLabel: string; tiles: string[]; bars: string[]; note: string };
	let { props, id }: BlockProps = $props();
	const platforms = $derived(list<Platform>(props.platforms).filter((p) => p.name));
	let active = $state(0);
	const tileTones = ['bg-bordeaux text-paper', 'bg-hemel text-espresso', 'bg-ivoire text-espresso'];
	const barTones = ['bg-bordeaux', 'bg-hemel'];

	function onkey(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!d) return;
		active = (active + d + platforms.length) % platforms.length;
		(document.getElementById(`${id}-tab-${active}`) as HTMLElement | null)?.focus();
	}
</script>

<section id={str(props.anchor) || undefined} class="scroll-mt-24 bg-ivoire py-section-sm">
	<Container>
		<CreatorHeading layout="center" eyebrow={str(props.eyebrow)} title={str(props.title)} />

		<div role="tablist" aria-label="Platform" tabindex="-1" class="mt-9 flex flex-wrap justify-center gap-2" onkeydown={onkey}>
			{#each platforms as p, i (i)}
				<button
					type="button"
					role="tab"
					id="{id}-tab-{i}"
					aria-selected={active === i}
					aria-controls="{id}-panel"
					tabindex={active === i ? 0 : -1}
					class={cn(
						'min-h-12 cursor-pointer rounded-full border border-bordeaux px-6 font-display text-xl italic transition-colors duration-400',
						active === i ? 'bg-bordeaux text-paper' : 'bg-paper text-bordeaux hover:bg-bordeaux/8'
					)}
					onclick={() => (active = i)}>{p.name}</button
				>
			{/each}
		</div>

		{#if platforms[active]}
			{@const p = platforms[active]}
			<div role="tabpanel" id="{id}-panel" aria-labelledby="{id}-tab-{active}" class="mt-8 overflow-hidden rounded-md border border-bordeaux bg-paper">
				<div class="relative flex flex-wrap items-end justify-between gap-6 bg-bordeaux px-6 py-8 sm:px-11">
					<span aria-hidden="true" class="stripes-bordeaux-soft absolute inset-y-0 right-0 w-[40%]"></span>
					<div class="relative">
						<h3 class="font-display text-5xl text-paper italic">{p.name}</h3>
						{#if p.handle}
							<a href={p.href || undefined} target="_blank" rel="noopener" class="mt-2 inline-block border-b border-hemel text-[0.6875rem] tracking-[0.2em] text-hemel uppercase">{p.handle} ↗</a>
						{/if}
					</div>
					<div class="relative text-right">
						<p class="font-display text-[clamp(3.5rem,2.5rem+4vw,6rem)] leading-none text-paper italic tabular">{p.headline}</p>
						<p class="mt-1 text-[0.6875rem] tracking-[0.2em] text-hemel uppercase">{p.headlineLabel}</p>
					</div>
				</div>
				<div class="grid gap-8 p-6 sm:p-11 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
					<div>
						<p class="type-eyebrow text-ink-soft">Kerncijfers</p>
						<ul class="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
							{#each pairs(p.tiles) as [value, label], i (i)}
								<li class={cn('rounded-md px-4.5 py-5', tileTones[i % 3])}>
									<p class="font-display text-4xl leading-none italic tabular">{value}</p>
									<p class={cn('mt-2.5 text-[0.625rem] leading-normal tracking-[0.16em] uppercase', i % 3 === 0 ? 'text-hemel' : 'text-bordeaux')}>{label}</p>
								</li>
							{/each}
						</ul>
					</div>
					{#if p.bars?.length}
						<div class="rounded-md border border-line-soft p-6">
							<p class="type-eyebrow text-ink-soft">Publiek</p>
							<ul class="mt-4 space-y-4">
								{#each pairs(p.bars) as [label, pct], i (i)}
									<li>
										<div class="flex items-baseline justify-between text-sm"><span>{label}</span><span class="font-display text-xl text-bordeaux italic">{pct}%</span></div>
										<div class="mt-1.5 h-2 rounded-full bg-ivoire">
											<div class={cn('h-2 rounded-full', barTones[i % 2])} style="width: {Math.min(100, Number(pct.replace(',', '.')) || 0)}%"></div>
										</div>
									</li>
								{/each}
							</ul>
						</div>
					{/if}
				</div>
				{#if p.note}<p class="border-t border-line-soft px-6 py-5 text-xs leading-relaxed text-ink-soft sm:px-11">{p.note}</p>{/if}
			</div>
		{/if}
		{#if str(props.updated)}<p class="mt-5 text-center text-xs text-ink-soft">Laatst bijgewerkt {str(props.updated)}</p>{/if}
	</Container>
</section>
