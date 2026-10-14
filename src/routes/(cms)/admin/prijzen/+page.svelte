<!-- PricingEditor: one course, one price, up to three ways to pay. Live OfferCard preview beside the form. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import OfferBlock from '$lib/components/public/blocks/OfferBlock.svelte';
	import { Button, Checkbox, Field, Input, toast } from '$lib/components/ui';
	import { formatPrice } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// svelte-ignore state_referenced_locally
	let plans = $state(data.plans.map((p) => ({ ...p, euros: String(p.amountCents / 100) })));
	// svelte-ignore state_referenced_locally
	let vat = $state(String(Math.round(data.product.vatRate * 100)));
	let busy = $state(false);

	const cents = (s: string) => Math.round(Number(s.replace(',', '.')) * 100) || 0;
	const previewCtx = $derived({
		...data.ctx,
		preview: true,
		plans: plans
			.filter((p) => p.active)
			.map((p) => ({ id: p.id, instalments: p.instalments, label: p.label, amount: formatPrice(cents(p.euros)), total: formatPrice(cents(p.euros) * p.instalments) }))
	});
	const base = $derived(cents(plans.find((p) => p.instalments === 1)?.euros ?? '0'));
</script>

<svelte:head><title>Prijzen · Beheer</title></svelte:head>

<PageHeader eyebrow="Academy" title="Prijzen & betaalplannen" description="Bedragen exclusief btw. Het totaal per plan wordt overal getoond, zodat niemand verrast wordt." />

<div class="mt-8 grid gap-10 2xl:grid-cols-[30rem_1fr]">
	<form
		method="POST"
		class="flex flex-col gap-8"
		use:enhance={() => {
			busy = true;
			return async ({ result, update }) => {
				busy = false;
				if (result.type === 'success' || result.type === 'failure') toast(String(result.data?.message ?? ''), result.type === 'failure' ? 'error' : 'info');
				await update({ reset: false });
			};
		}}
	>
		{#each plans as plan (plan.id)}
			<fieldset class="flex flex-col gap-4 border-t border-bordeaux pt-4">
				<legend class="type-eyebrow pt-4 text-bordeaux">{plan.instalments === 1 ? 'In één keer' : `${plan.instalments} termijnen`}</legend>
				<div class="grid grid-cols-2 gap-4">
					<Field label="Label" for="label-{plan.id}"><Input id="label-{plan.id}" name="label-{plan.id}" bind:value={plan.label} class="h-10 text-ui" /></Field>
					<Field label="Bedrag per termijn (€)" for="amount-{plan.id}">
						<Input id="amount-{plan.id}" name="amount-{plan.id}" inputmode="decimal" bind:value={plan.euros} class="tabular h-10 text-ui" />
					</Field>
				</div>
				<div class="flex flex-wrap items-center justify-between gap-3">
					<Checkbox name="active-{plan.id}" bind:checked={plan.active}>Actief op de verkooppagina</Checkbox>
					<p class="tabular text-ui text-ink-soft">
						Totaal {formatPrice(cents(plan.euros) * plan.instalments)}
						{#if plan.instalments > 1 && base}<span>· +{formatPrice(cents(plan.euros) * plan.instalments - base)} t.o.v. in één keer</span>{/if}
					</p>
				</div>
			</fieldset>
		{/each}
		<fieldset class="border-t border-bordeaux pt-4">
			<legend class="type-eyebrow pt-4 text-bordeaux">Btw</legend>
			<Field label="Btw-tarief (%)" for="vat" hint="Prijzen worden excl. btw getoond; de btw staat als aparte regel bij het afrekenen. (Open vraag voor de boekhouder: incl. of excl. voor consumenten.)">
				<Input id="vat" name="vatRate" inputmode="decimal" bind:value={vat} class="tabular h-10 w-32 text-ui" />
			</Field>
		</fieldset>
		<div><Button type="submit" loading={busy}>Bewaar prijzen</Button></div>
	</form>

	<div>
		<p class="type-eyebrow mb-3 text-bordeaux">Live voorbeeld · aanbod op de verkooppagina</p>
		<div class="overflow-hidden border border-line-soft">
			{#if data.offer}
				<OfferBlock props={data.offer.props} ctx={previewCtx} id={data.offer.id} index={0} />
			{:else}
				<p class="p-6 text-ink-soft">De academy-pagina heeft geen aanbod-blok.</p>
			{/if}
		</div>
	</div>
</div>
