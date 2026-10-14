<script lang="ts">
	import { page } from '$app/state';
	import DataTable from '$lib/components/cms/DataTable.svelte';
	import EmptyState from '$lib/components/cms/EmptyState.svelte';
	import FilterBar from '$lib/components/cms/FilterBar.svelte';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import type { Column } from '$lib/components/cms/types';
	import { StatusBadge } from '$lib/components/ui';
	import { formatDate, formatPrice } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	type Row = (typeof data.orders)[number];

	let query = $state('');
	// svelte-ignore state_referenced_locally
	let filters = $state<Record<string, string>>({ status: page.url.searchParams.get('status') ?? '' });

	const rows = $derived(
		data.orders.filter(
			(o) => (!query || `${o.number} ${o.name} ${o.email}`.toLowerCase().includes(query.toLowerCase())) && (!filters.status || o.status === filters.status)
		)
	);
	const paid = $derived(rows.reduce((s, o) => s + o.paidCents, 0));
	const columns: Column<Row>[] = [
		{ key: 'number', label: 'Bestelling', sortable: true },
		{ key: 'name', label: 'Klant', sortable: true },
		{ key: 'plan', label: 'Plan', sortable: true },
		{ key: 'status', label: 'Status', sortable: true },
		{ key: 'paidCents', label: 'Betaald / totaal', align: 'right', sortable: true, value: (r) => r.paidCents },
		{ key: 'createdAt', label: 'Datum', align: 'right', sortable: true }
	];
	const statuses = [
		{ value: 'pending', label: 'In afwachting' },
		{ value: 'active', label: 'Actief (termijnen)' },
		{ value: 'paid', label: 'Betaald' },
		{ value: 'past_due', label: 'Achterstallig' },
		{ value: 'refunded', label: 'Terugbetaald' },
		{ value: 'cancelled', label: 'Geannuleerd' }
	];
</script>

<svelte:head><title>Bestellingen · Beheer</title></svelte:head>

<PageHeader eyebrow="Academy" title="Bestellingen" description="Toegang ontstaat pas wanneer de ondertekende webhook van de betaalprovider binnenkomt. Hier zie je elke stap." />

<FilterBar bind:query bind:values={filters} filters={[{ key: 'status', label: 'Status', options: statuses }]} placeholder="Zoek op nummer, naam of e-mail…" />
<p class="tabular mb-3 text-ink-soft">{rows.length} bestellingen · {formatPrice(paid, { exact: true })} ontvangen (incl. btw)</p>

<DataTable {rows} {columns} href={(r) => `/admin/bestellingen/${r.id}`}>
	{#snippet cell(r, col)}
		{#if col.key === 'number'}<span class="font-medium">{r.number}</span>
		{:else if col.key === 'name'}{r.name}<span class="block text-caption text-ink-soft">{r.email}</span>
		{:else if col.key === 'plan'}{r.plan}
		{:else if col.key === 'status'}<StatusBadge status={r.status} />
		{:else if col.key === 'paidCents'}{formatPrice(r.paidCents, { exact: true })} <span class="text-ink-soft">/ {formatPrice(r.totalCents, { exact: true })}</span>
		{:else}{formatDate(r.createdAt, 'short')}{/if}
	{/snippet}
	{#snippet empty()}<EmptyState text="Geen bestellingen die hierbij passen." />{/snippet}
</DataTable>
