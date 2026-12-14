<!-- Invoice, set like the brand's letterhead (§07): long lockup, hairlines, tabular numerals. Prints to A4. -->
<script lang="ts">
	import { Logo } from '$lib/components/editorial';
	import type { InvoiceData } from '$lib/server/invoices';

	let { invoice }: { invoice: InvoiceData } = $props();
</script>

<svelte:head><title>Factuur {invoice.number}</title></svelte:head>

<div class="px-gutter py-10 print:p-0">
	<div class="mx-auto max-w-3xl">
		<div class="mb-6 flex justify-end gap-6 print:hidden">
			<a href="/learn/account" class="type-eyebrow link-quiet">Terug naar account</a>
			<button type="button" class="type-eyebrow link-quiet cursor-pointer" onclick={() => window.print()}>Afdrukken of bewaren als pdf</button>
		</div>

		<article class="bg-paper p-8 shadow-paper sm:p-14 print:shadow-none">
			<header class="flex flex-wrap items-start justify-between gap-6 border-b border-line-soft pb-8">
				<Logo variant="long" width={220} />
				<p class="type-eyebrow text-right leading-6 text-espresso">
					FDM Collective BV<br />Karel Ledeganckstraat 33, 9940 Evergem<br />BE 1044.713.259
				</p>
			</header>

			<div class="mt-10 flex flex-wrap justify-between gap-8">
				<div>
					<p class="type-eyebrow text-bordeaux">Factuur aan</p>
					<p class="mt-2">{invoice.buyer.name}</p>
					{#if invoice.buyer.attention}<p class="text-ui">t.a.v. {invoice.buyer.attention}</p>{/if}
					<p class="text-ui">{invoice.buyer.email} · {invoice.buyer.country}</p>
					{#if invoice.buyer.vatNumber}<p class="text-ui">Btw {invoice.buyer.vatNumber}</p>{/if}
				</div>
				<dl class="tabular grid grid-cols-[auto_auto] gap-x-6 gap-y-1 text-ui">
					<dt class="type-eyebrow text-bordeaux">Factuur</dt><dd>{invoice.number}</dd>
					<dt class="type-eyebrow text-bordeaux">Datum</dt><dd>{invoice.date}</dd>
					<dt class="type-eyebrow text-bordeaux">Bestelling</dt><dd>{invoice.orderNumber}</dd>
				</dl>
			</div>

			<h1 class="type-h2 mt-12">Factuur{#if invoice.refunded}<span class="accent-roman"> · terugbetaald</span>{/if}</h1>

			<table class="tabular mt-6 w-full text-ui">
				<thead>
					<tr class="border-y border-line text-left">
						<th class="type-eyebrow py-3 font-medium text-bordeaux">Omschrijving</th>
						<th class="type-eyebrow py-3 text-right font-medium text-bordeaux">Bedrag</th>
					</tr>
				</thead>
				<tbody>
					<tr class="border-b border-line-soft"><td class="py-4 pr-6">{invoice.line}</td><td class="py-4 text-right">{invoice.net}</td></tr>
					<tr class="border-b border-line-soft"><td class="py-3">{invoice.vatLabel}</td><td class="py-3 text-right">{invoice.vat}</td></tr>
					<tr><td class="type-eyebrow py-4 text-bordeaux">Totaal</td><td class="py-4 text-right font-display text-3xl text-bordeaux italic">{invoice.gross}</td></tr>
				</tbody>
			</table>

			{#if invoice.reverseCharge}
				<p class="mt-4 text-small text-ink-soft">Btw verlegd: verlegging van heffing, art. 196 Richtlijn 2006/112/EG.</p>
			{/if}
			<footer class="mt-14 flex justify-between border-t border-line-soft pt-5">
				<p class="type-eyebrow text-espresso/70">— FDM Collective BV · ugc@byfxm.com —</p>
				<p class="type-eyebrow text-espresso/70">Betaald</p>
			</footer>
		</article>
	</div>
</div>
