<script lang="ts">
	import { enhance } from '$app/forms';
	import DataTable from '$lib/components/cms/DataTable.svelte';
	import EmptyState from '$lib/components/cms/EmptyState.svelte';
	import FilterBar from '$lib/components/cms/FilterBar.svelte';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import type { Column } from '$lib/components/cms/types';
	import { Button, Dialog, Field, Input, StatusBadge, toast } from '$lib/components/ui';
	import { formatDate } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	type Row = (typeof data.pages)[number];

	let query = $state('');
	let filters = $state<Record<string, string>>({});
	let selected = $state<string[]>([]);
	let createOpen = $state(false);

	const rows = $derived(
		data.pages.filter(
			(p) =>
				(!query || `${p.title} ${p.slug}`.toLowerCase().includes(query.toLowerCase())) &&
				(!filters.status || p.status === filters.status)
		)
	);
	const columns: Column<Row>[] = [
		{ key: 'title', label: 'Titel', sortable: true },
		{ key: 'slug', label: 'Adres', sortable: true },
		{ key: 'status', label: 'Status', sortable: true },
		{ key: 'blocks', label: 'Blokken', align: 'right', value: (r) => r.blocks },
		{ key: 'updatedAt', label: 'Laatst gewijzigd', sortable: true, align: 'right' }
	];
	const statusOptions = [
		{ value: 'draft', label: 'Concept' },
		{ value: 'scheduled', label: 'Gepland' },
		{ value: 'published', label: 'Gepubliceerd' },
		{ value: 'archived', label: 'Gearchiveerd' }
	];
</script>

<svelte:head><title>Pagina’s · Beheer</title></svelte:head>

<PageHeader eyebrow="Inhoud" title="Pagina’s" description="Elke pagina is opgebouwd uit merkveilige blokken. Wat je publiceert, verschijnt meteen op de site.">
	{#snippet actions()}
		<Button size="sm" onclick={() => (createOpen = true)}>Nieuwe pagina</Button>
	{/snippet}
</PageHeader>

<FilterBar bind:query bind:values={filters} filters={[{ key: 'status', label: 'Status', options: statusOptions }]} placeholder="Zoek op titel of adres…" />

{#if selected.length}
	<form
		method="POST"
		action="?/archive"
		class="mb-3 flex items-center gap-4 bg-ivoire px-4 py-2"
		use:enhance={() => async ({ result, update }) => {
			if (result.type === 'success' || result.type === 'failure') toast(String(result.data?.message ?? ''), result.type === 'failure' ? 'error' : 'info');
			selected = [];
			await update();
		}}
	>
		<input type="hidden" name="ids" value={selected.join(',')} />
		<span>{selected.length} geselecteerd</span>
		<Button type="submit" variant="quiet">Archiveer selectie</Button>
	</form>
{/if}

<DataTable {rows} {columns} selectable bind:selected href={(r) => `/admin/paginas/${r.id}`}>
	{#snippet cell(r, col)}
		{#if col.key === 'title'}
			<span class="font-medium">{r.title}</span>
			{#if r.system}<span class="type-eyebrow ml-2 text-ink-soft">systeem</span>{/if}
			{#if r.unpublishedChanges}<span class="type-eyebrow ml-2 text-bordeaux">◈ wijzigingen niet gepubliceerd</span>{/if}
		{:else if col.key === 'slug'}<span class="text-ink-soft">/{r.slug}</span>
		{:else if col.key === 'status'}<StatusBadge status={r.status} />
		{:else if col.key === 'blocks'}{r.blocks}
		{:else if col.key === 'updatedAt'}{formatDate(r.updatedAt, 'time')}{/if}
	{/snippet}
	{#snippet empty()}<EmptyState text="Geen pagina’s gevonden." />{/snippet}
</DataTable>

<Dialog bind:open={createOpen} title="Nieuwe pagina">
	<form method="POST" action="?/create" class="flex flex-col gap-6">
		<Field label="Titel" for="new-title" hint="Het adres maken we automatisch, je kan het later aanpassen.">
			<Input id="new-title" name="title" required placeholder="Bijv. Coaching" />
		</Field>
		<div class="flex justify-end"><Button type="submit">Maak pagina</Button></div>
	</form>
</Dialog>
