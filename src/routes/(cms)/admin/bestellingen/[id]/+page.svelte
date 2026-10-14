<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '$app/forms';
	import ConfirmDialog from '$lib/components/cms/ConfirmDialog.svelte';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import { Button, Link, StatusBadge, toast } from '$lib/components/ui';
	import { formatDate } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let refundOpen = $state(false);
	let busy = $state(false);

	const submit: SubmitFunction = () => {
		busy = true;
		return async ({ result, update }) => {
			busy = false;
			if (result.type === 'success' || result.type === 'failure') toast(String(result.data?.message ?? ''), result.type === 'failure' ? 'error' : 'info');
			await update();
		};
	};
</script>

<svelte:head><title>{data.order.number} · Beheer</title></svelte:head>

<PageHeader eyebrow="Bestelling" title={data.order.number}>
	{#snippet actions()}
		<StatusBadge status={data.order.status} />
		<span class="type-eyebrow text-ink-soft">toegang</span><StatusBadge status={data.access} />
	{/snippet}
</PageHeader>

<div class="mt-8 grid gap-10 xl:grid-cols-[1fr_22rem]">
	<div class="flex flex-col gap-10">
		<section>
			<h2 class="type-eyebrow border-b border-line pb-2 text-bordeaux">Termijnen</h2>
			<table class="tabular w-full text-ui">
				<thead>
					<tr class="border-b border-line-soft text-left">
						<th class="type-eyebrow py-2 font-medium text-bordeaux">#</th>
						<th class="type-eyebrow py-2 font-medium text-bordeaux">Vervaldag</th>
						<th class="type-eyebrow py-2 font-medium text-bordeaux">Betaald op</th>
						<th class="type-eyebrow py-2 text-right font-medium text-bordeaux">Bedrag</th>
						<th class="type-eyebrow py-2 pl-4 font-medium text-bordeaux">Status</th>
						<th class="type-eyebrow py-2 font-medium text-bordeaux">Factuur</th>
					</tr>
				</thead>
				<tbody>
					{#each data.payments as p (p.id)}
						<tr class="border-b border-line-soft">
							<td class="py-3">{p.sequence}</td>
							<td class="py-3">{formatDate(p.dueAt, 'short')}</td>
							<td class="py-3">{formatDate(p.paidAt, 'short')}</td>
							<td class="py-3 text-right">{p.gross}</td>
							<td class="py-3 pl-4"><StatusBadge status={p.status} /></td>
							<td class="py-3">{#if p.invoiceNumber}<Link href="/learn/account/factuur/{p.id}">{p.invoiceNumber}</Link>{:else}—{/if}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<p class="tabular mt-3 text-ink-soft">Betaald {data.paid} van {data.total} · {data.plan?.label}</p>
			{#if data.order.status === 'past_due' && data.order.graceUntil}
				<p class="mt-3 border-l border-bordeaux bg-ivoire px-4 py-3">◆ Achterstallig. Toegang blijft actief tot {formatDate(data.order.graceUntil, 'time')}.</p>
			{/if}
		</section>

		<section>
			<h2 class="type-eyebrow border-b border-line pb-2 text-bordeaux">Webhooks van de betaalprovider</h2>
			<ul>
				{#each data.events as e (e.id)}
					<li class="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line-soft py-2.5">
						<span class="tabular w-28 text-caption text-ink-soft">{formatDate(e.createdAt, 'time')}</span>
						<span class="font-mono text-caption">{e.type}</span>
						<span class="flex-1 text-ink-soft">{e.result}</span>
						<form method="POST" action="?/replay" use:enhance={submit}>
							<input type="hidden" name="event" value={e.id} />
							<button class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux" title="Stuur dit event opnieuw: het mag niets veranderen">Replay</button>
						</form>
					</li>
				{:else}
					<li class="py-4 text-ink-soft">Nog geen webhooks voor deze bestelling (seeddata).</li>
				{/each}
			</ul>
		</section>

		<section>
			<h2 class="type-eyebrow border-b border-line pb-2 text-bordeaux">E-mails naar deze klant</h2>
			<ul>
				{#each data.emails as m (m.id)}
					<li class="flex gap-4 border-b border-line-soft py-2.5">
						<span class="tabular w-28 text-caption text-ink-soft">{formatDate(m.createdAt, 'time')}</span>
						<a href="/admin/emails?id={m.id}" class="flex-1 hover:text-bordeaux">{m.subject}</a>
					</li>
				{:else}
					<li class="py-4 text-ink-soft">Nog geen e-mails.</li>
				{/each}
			</ul>
		</section>
	</div>

	<aside class="flex flex-col gap-6">
		<div class="bg-ivoire p-5">
			<p class="type-eyebrow text-bordeaux">Klant</p>
			{#if data.user}
				<p class="mt-2 font-display text-xl text-bordeaux italic">{data.user.name}</p>
				<p>{data.user.email}</p>
				<p class="mt-3"><Link href="/admin/gebruikers?user={data.user.id}" class="type-eyebrow">Bekijk profiel</Link></p>
			{/if}
			<dl class="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-caption">
				<dt class="text-ink-soft">Land</dt><dd>{data.order.billingCountry}</dd>
				<dt class="text-ink-soft">Btw</dt><dd>{Math.round(data.order.vatRate * 100)}% {data.order.vatNumber ? `· ${data.order.vatNumber}` : ''}</dd>
				{#if data.order.companyName}<dt class="text-ink-soft">Bedrijf</dt><dd>{data.order.companyName}</dd>{/if}
				<dt class="text-ink-soft">Afstand herroeping</dt><dd>{formatDate(data.order.withdrawalWaiverAt, 'time')}</dd>
				<dt class="text-ink-soft">Provider</dt><dd class="font-mono">{data.order.provider} · {data.order.providerRef}</dd>
			</dl>
		</div>

		<div class="border border-line-soft p-5">
			<p class="type-eyebrow text-bordeaux">Demo · betaalprovider simuleren</p>
			<p class="mt-2 text-caption text-ink-soft">In productie int Mollie of Stripe de termijnen op schema en stuurt het een webhook. Hier doe je dat met de hand.</p>
			<div class="mt-4 flex flex-col gap-3">
				<form method="POST" action="?/charge" use:enhance={submit} class="flex flex-wrap gap-3">
					<Button type="submit" name="outcome" value="paid" variant="secondary" size="sm" disabled={!data.hasOpen || busy}>Volgende termijn: geslaagd</Button>
					<Button type="submit" name="outcome" value="failed" variant="quiet" disabled={!data.hasOpen || busy}>…mislukt</Button>
				</form>
				{#if data.order.status === 'past_due'}
					<form method="POST" action="?/expireGrace" use:enhance={submit}>
						<Button type="submit" variant="quiet">Respijt laten verlopen</Button>
					</form>
				{/if}
			</div>
		</div>

		{#if data.refundable}
			<div class="border border-line-soft p-5">
				<p class="type-eyebrow text-bordeaux">Terugbetalen</p>
				<p class="mt-2 text-caption text-ink-soft">
					{data.withinWindow ? 'Binnen de 48-urenregeling.' : 'Buiten de 48 uur: terugbetalen kan, maar is een uitzondering.'} De toegang wordt meteen afgesloten.
				</p>
				<div class="mt-4"><Button variant="secondary" size="sm" onclick={() => (refundOpen = true)}>Terugbetalen…</Button></div>
			</div>
		{/if}
	</aside>
</div>

<ConfirmDialog
	bind:open={refundOpen}
	title="Bestelling terugbetalen"
	message="Je betaalt alle ontvangen termijnen van {data.order.number} terug aan {data.user?.name}. Openstaande termijnen worden geannuleerd en de toegang tot de cursus wordt afgesloten."
	action="?/refund"
	confirmLabel="Betaal terug"
	typeToConfirm={data.user?.email}
	onresult={(ok, msg) => toast(msg ?? (ok ? 'Terugbetaald.' : 'Dat lukte niet.'), ok ? 'info' : 'error')}
/>
