<script lang="ts">
	import DataTable from '$lib/components/cms/DataTable.svelte';
	import EmptyState from '$lib/components/cms/EmptyState.svelte';
	import FilterBar from '$lib/components/cms/FilterBar.svelte';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import type { Column } from '$lib/components/cms/types';
	import { Button, StatusBadge } from '$lib/components/ui';
	import { formatDate } from '$lib/utils';
	import { plainText } from '$lib/utils/inline';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	type Row = (typeof data.posts)[number];
	let query = $state('');
	let filters = $state<Record<string, string>>({});

	const rows = $derived(
		data.posts.filter(
			(p) =>
				(!query || plainText(p.title).toLowerCase().includes(query.toLowerCase())) &&
				(!filters.kind || p.kind === filters.kind) &&
				(!filters.status || p.status === filters.status)
		)
	);
	const columns: Column<Row>[] = [
		{ key: 'title', label: 'Titel', sortable: true, value: (r) => plainText(r.title) },
		{ key: 'kind', label: 'Soort', sortable: true },
		{ key: 'status', label: 'Status', sortable: true },
		{ key: 'publishedAt', label: 'Verschenen', sortable: true, align: 'right', value: (r) => r.publishedAt ?? '' }
	];
</script>

<svelte:head><title>Brieven & gidsen · Beheer</title></svelte:head>

<PageHeader eyebrow="Inhoud" title="Brieven & gidsen" description="De wekelijkse brieven en de gratis gidsen. Schrijf in blokken, net als op de pagina’s.">
	{#snippet actions()}<Button href="/admin/brieven/nieuw" size="sm">Nieuwe brief</Button>{/snippet}
</PageHeader>

<FilterBar
	bind:query
	bind:values={filters}
	filters={[
		{ key: 'kind', label: 'Soort', options: [{ value: 'brief', label: 'Brief' }, { value: 'gids', label: 'Gids' }] },
		{ key: 'status', label: 'Status', options: [{ value: 'draft', label: 'Concept' }, { value: 'published', label: 'Gepubliceerd' }, { value: 'archived', label: 'Gearchiveerd' }] }
	]}
/>

<DataTable {rows} {columns} href={(r) => `/admin/brieven/${r.id}`}>
	{#snippet cell(r, col)}
		{#if col.key === 'title'}<span class="font-display text-lg italic">{plainText(r.title)}</span>
		{:else if col.key === 'kind'}<span class="type-eyebrow text-ink-soft">{r.kind === 'brief' ? 'Brief' : 'Gids'}</span>
		{:else if col.key === 'status'}<StatusBadge status={r.status} />
		{:else}{formatDate(r.publishedAt, 'short')}{/if}
	{/snippet}
	{#snippet empty()}<EmptyState text="Nog geen brieven. Begin met de eerste." actionLabel="Nieuwe brief" href="/admin/brieven/nieuw" />{/snippet}
</DataTable>
