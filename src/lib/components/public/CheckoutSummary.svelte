<!-- CheckoutSummary: receipt-like. Hairline rows, tabular numerals, total in italic, VAT as its own line. -->
<script lang="ts">
	import { formatPrice } from '$lib/utils';

	let {
		productTitle,
		instalments,
		amountCents,
		vatRate
	}: { productTitle: string; instalments: number; amountCents: number; vatRate: number } = $props();

	const vat = $derived(Math.round(amountCents * vatRate));
	const gross = $derived(amountCents + vat);
	const total = $derived(gross * instalments);
</script>

<div class="bg-ivoire p-6 sm:p-8">
	<p class="type-eyebrow text-bordeaux">Je bestelling</p>
	<p class="mt-3 font-display text-2xl text-bordeaux italic">{productTitle}</p>
	<p class="text-ui text-espresso">8 modules · levenslange toegang · besloten Telegram-groep</p>

	<dl class="tabular mt-6 border-t border-bordeaux/30 text-ui">
		<div class="flex justify-between gap-4 border-b border-bordeaux/30 py-3">
			<dt>{instalments > 1 ? `Termijn 1 van ${instalments}` : 'Cursus'}</dt>
			<dd>{formatPrice(amountCents, { exact: true })}</dd>
		</div>
		<div class="flex justify-between gap-4 border-b border-bordeaux/30 py-3">
			<dt>{vatRate > 0 ? `Btw ${Math.round(vatRate * 100)}%` : 'Btw verlegd (art. 196 Btw-richtlijn)'}</dt>
			<dd>{formatPrice(vat, { exact: true })}</dd>
		</div>
		<div class="flex items-baseline justify-between gap-4 py-4">
			<dt class="type-eyebrow text-bordeaux">Vandaag te betalen</dt>
			<dd class="font-display text-3xl text-bordeaux italic">{formatPrice(gross, { exact: true })}</dd>
		</div>
	</dl>
	{#if instalments > 1}
		<p class="border-t border-bordeaux/30 pt-4 text-small text-espresso">
			Daarna {instalments - 1} × {formatPrice(gross, { exact: true })}, telkens een maand later.
			<span class="block">Totaal van je plan: <strong class="font-medium">{formatPrice(total, { exact: true })}</strong> incl. btw.</span>
		</p>
	{/if}
	<p class="mt-6 flex gap-2 font-display text-lg leading-snug text-espresso italic">
		<span class="text-bordeaux not-italic" aria-hidden="true">◇</span>
		Binnen 48 uur van gedachten veranderd? Je krijgt je volledige bedrag terug.
	</p>
</div>
