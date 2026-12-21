<!--
	Offer after her "Dit is wat je krijgt": a full Bordeaux section. Centered head (Rose eyebrow, Paper H2 with a Rose
	script accent), the inclusions in a Paper "stack" card (round ticks, italic values), then her three payment options:
	the one-time payment as the Paper card with "Beste keuze", the instalments as outlined cards. Each option goes to
	the HeyClients checkout, where the buyer confirms the plan. Guarantee in a Paper card under it.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { SectionHeader } from '$lib/components/editorial';
	import { ACADEMY_CHECKOUT_URL } from '$lib/academy';
	import { cn } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const inclusions = $derived(list<{ label: string; value: string }>(props.inclusions));
	// The academy is sold through Femke's HeyClients checkout, where the buyer picks the plan.
	const href = $derived(ctx.preview ? '#' : ACADEMY_CHECKOUT_URL);
	const plans = $derived([...ctx.plans].sort((a, b) => a.instalments - b.instalments));
	const label = $derived(str(props.buttonLabel) || 'Ik doe mee');
	// her round guarantee stamp: the number of hours, read from the guarantee text ("binnen 48 uur")
	const hours = $derived(str(props.guarantee).match(/(\d+)\s*uur/)?.[1]);
</script>

<section id="aanbod" class="scroll-mt-20 overflow-hidden bg-bordeaux py-section text-paper" data-surface="bordeaux" data-offer>
	<Container>
		<SectionHeader eyebrow={str(props.mark)} title={str(props.title)} epigraph={str(props.epigraph)} tone="inverse" align="center" />

		{#if inclusions.length}
			<div class="mx-auto mt-[clamp(36px,4.5vw,52px)] max-w-3xl rounded-lg bg-paper p-[clamp(22px,3vw,38px)] text-espresso">
				<ul>
					{#each inclusions as item, i (i)}
						<li class="grid grid-cols-[30px_1fr_auto] items-start gap-3.5 border-t border-line-soft py-4 first:border-t-0 first:pt-1">
							<span class="grid size-7 place-items-center rounded-full bg-bordeaux text-xs text-paper" aria-hidden="true">✓</span>
							<b class="text-[15.5px] font-semibold">{item.label}</b>
							{#if item.value}<span class="font-display text-[21px] whitespace-nowrap text-bordeaux italic tabular">{item.value}</span>{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if plans.length}
			<div class="mt-8 grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr]">
				{#each plans as plan, i (plan.id)}
					{@const full = i === 0}
					<a
						{href}
						class={cn(
							'group relative flex flex-col gap-2 rounded-[28px] border px-[26px] pt-[30px] pb-[26px] transition-[transform,background-color,border-color] duration-[350ms] ease-quiet hover:-translate-y-1',
							full
								? 'border-paper bg-paper text-espresso hover:bg-cream md:col-span-2 lg:col-span-1'
								: 'border-paper/30 text-paper hover:border-paper/70 hover:bg-paper/6'
						)}
					>
						{#if full}
							<span class="absolute -top-[13px] left-[26px] rounded-full bg-rose px-3.5 py-[7px] text-[10px] font-semibold tracking-[0.22em] text-bordeaux uppercase">Beste keuze</span>
						{/if}
						<span class={cn('text-[10.5px] tracking-[0.24em] uppercase', full ? 'text-bordeaux' : 'text-rose')}>{plan.label}</span>
						<span
							class={cn(
								'font-display leading-none italic tabular',
								full ? 'text-[clamp(60px,6vw,84px)] text-bordeaux' : 'text-[clamp(46px,4.6vw,60px)]'
							)}>{plan.instalments > 1 ? `${plan.instalments} × ${plan.amount}` : plan.amount}</span
						>
						<span class={cn('mt-1.5 text-[11px] tracking-[0.2em] uppercase', full ? 'text-ink-soft' : 'opacity-80')}>excl. btw</span>
						<span class={cn('text-sm tabular', full ? 'text-ink-soft' : 'opacity-90')}>
							{plan.instalments > 1 ? `Totaal ${plan.total}, over ${plan.instalments} maanden` : 'Eén betaling, levenslange toegang'}
						</span>
						<span class="mt-auto pt-3.5">
							<span
								class={cn(
									'inline-flex items-center gap-2.5 rounded-full border px-5 py-[13px] text-[11px] font-semibold tracking-[0.2em] uppercase',
									full ? 'border-bordeaux bg-bordeaux text-paper' : 'border-paper/60'
								)}
								>{label}<span aria-hidden="true" class="transition-transform duration-300 ease-quiet group-hover:translate-x-1">→</span></span
							>
						</span>
					</a>
				{/each}
			</div>
			<p class="mt-5 text-center text-[12.5px] text-paper/80">🔒 Veilig betalen · je kiest je betaalplan in de volgende stap</p>
		{/if}

		{#if str(props.guarantee)}
			<div class="mt-[22px] flex flex-col gap-4 rounded-lg bg-paper p-[clamp(24px,3.2vw,38px)] text-espresso sm:flex-row sm:items-center sm:gap-8">
				<span aria-hidden="true" class="grid size-[88px] shrink-0 place-items-center rounded-full border border-bordeaux text-center font-display text-[30px] leading-none text-bordeaux italic">{hours ? `${hours}u` : '✦'}</span>
				<p class="font-display text-[clamp(20px,1.8vw,23px)] leading-[1.32]">{@html inline(str(props.guarantee))}</p>
			</div>
		{/if}
	</Container>
</section>
