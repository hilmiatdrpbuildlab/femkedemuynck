<!--
	OfferCard: Ivoire-on-Bordeaux, the page's one full-bleed Bordeaux block.
	Inclusions as a hairline list; stated values in quiet type, never struck-through red.
	Price in Cormorant italic 300 with an "excl. btw" caption. One of three action points.
-->
<script lang="ts">
	import { Button, Container } from '$lib/components/ui';
	import { SectionHeader } from '$lib/components/editorial';
	import PaymentPlanSelector from '../PaymentPlanSelector.svelte';
	import { inline } from '$lib/utils/inline';
	import { list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const inclusions = $derived(list<{ label: string; value: string }>(props.inclusions));

	let selected = $state<string | undefined>(undefined);
	const plan = $derived(ctx.plans.find((p) => p.id === selected) ?? ctx.plans[0]);
	const href = $derived(ctx.preview ? '#' : `/checkout?plan=${plan?.id ?? ''}`);
</script>

<section id="aanbod" class="scroll-mt-20 bg-bordeaux py-section text-ivoire" data-surface="bordeaux" data-offer>
	<Container>
		<div class="grid gap-16 lg:grid-cols-12">
			<div class="lg:col-span-5">
				<SectionHeader mark={str(props.mark)} title={str(props.title)} epigraph={str(props.epigraph)} tone="inverse" />
				<ul class="mt-10 border-t border-ivoire/40">
					{#each inclusions as item, i (i)}
						<li class="flex items-baseline justify-between gap-6 border-b border-ivoire/40 py-4">
							<span class="flex gap-3"><span class="text-hemel" aria-hidden="true">◆</span>{item.label}</span>
							{#if item.value}<span class="tabular shrink-0 text-small text-ivoire/70">{item.value}</span>{/if}
						</li>
					{/each}
				</ul>
			</div>

			<div class="lg:col-span-6 lg:col-start-7">
				<div class="border border-ivoire/40 p-6 sm:p-10">
					<p class="type-eyebrow text-ivoire/85">The Paid Creator Academy</p>
					{#if plan}
						<p class="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
							<span class="font-display text-[clamp(3.5rem,2.5rem+4vw,5.5rem)] leading-none font-light italic">
								{plan.instalments > 1 ? `${plan.instalments} × ${plan.amount}` : plan.amount}
							</span>
							<span class="type-eyebrow text-ivoire/80">excl. btw</span>
						</p>
						<p class="tabular mt-3 text-small text-ivoire/80">
							{plan.instalments > 1 ? `Totaal ${plan.total}, verspreid over ${plan.instalments} maanden.` : 'Eén betaling, levenslange toegang.'}
						</p>
					{/if}

					<PaymentPlanSelector plans={ctx.plans} bind:selected tone="bordeaux" class="mt-10 lg:grid-cols-1 2xl:grid-cols-3" />

					<div class="mt-10">
						<Button href={href} variant="inverse" size="lg" full>{str(props.buttonLabel) || 'Schrijf je in'}</Button>
					</div>
					{#if str(props.guarantee)}
						<p class="mt-8 flex gap-3 border-t border-ivoire/40 pt-6 font-display text-lg leading-snug italic">
							<span class="not-italic text-hemel" aria-hidden="true">◇</span>
							<span>{@html inline(str(props.guarantee))}</span>
						</p>
					{/if}
				</div>
			</div>
		</div>
	</Container>
</section>
