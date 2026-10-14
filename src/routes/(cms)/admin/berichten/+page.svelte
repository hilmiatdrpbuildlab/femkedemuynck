<script lang="ts">
	import { enhance } from '$app/forms';
	import DataTable from '$lib/components/cms/DataTable.svelte';
	import EmptyState from '$lib/components/cms/EmptyState.svelte';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import type { Column } from '$lib/components/cms/types';
	import { StatusBadge, Tag } from '$lib/components/ui';
	import { cn, formatDate } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	type Tab = 'berichten' | 'brieven' | 'contacten';
	let tab = $state<Tab>('berichten');
	type Sub = (typeof data.subscribers)[number];
	type Con = (typeof data.contacts)[number];

	const tabs = $derived<Array<[Tab, string]>>([
		['berichten', `Berichten (${data.messages.length})`],
		['brieven', `Brieven-lezers (${data.subscribers.length})`],
		['contacten', `Contacten (${data.contacts.length})`]
	]);
	const subCols: Column<Sub>[] = [
		{ key: 'email', label: 'E-mail', sortable: true },
		{ key: 'status', label: 'Status', sortable: true },
		{ key: 'createdAt', label: 'Ingeschreven', sortable: true, align: 'right' }
	];
	const conCols: Column<Con>[] = [
		{ key: 'email', label: 'Contact', sortable: true },
		{ key: 'lists', label: 'Lijsten' },
		{ key: 'marketingConsent', label: 'Marketing', sortable: true, value: (r) => (r.marketingConsent ? 1 : 0) },
		{ key: 'updatedAt', label: 'Gesynchroniseerd', sortable: true, align: 'right' }
	];
</script>

<svelte:head><title>Berichten & lijsten · Beheer</title></svelte:head>

<PageHeader
	eyebrow="Contact"
	title="Berichten & lijsten"
	description="Contactformulier, brieven-lezers (dubbele opt-in) en de contactenlijst zoals die naar Brevo gesynchroniseerd wordt. Toestemming voor marketing blijft apart."
/>

<div role="tablist" class="mt-6 flex gap-6 border-b border-line-soft">
	{#each tabs as [k, label] (k)}
		<button
			role="tab"
			aria-selected={tab === k}
			class={cn('type-eyebrow -mb-px cursor-pointer border-b pb-2', tab === k ? 'border-bordeaux text-bordeaux' : 'border-transparent text-ink-soft')}
			onclick={() => (tab = k)}>{label}</button
		>
	{/each}
</div>

{#if tab === 'berichten'}
	{#each data.messages as m (m.id)}
		<article class="border-b border-line-soft py-5">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<p class="flex flex-wrap items-center gap-2">
					{#if !m.read}<span class="text-bordeaux" aria-label="ongelezen">◆</span>{/if}
					<span class="font-medium">{m.name}</span>
					<a class="link-quiet text-caption" href="mailto:{m.email}">{m.email}</a>
					<Tag tone="outline">{m.topic}</Tag>
				</p>
				<span class="flex items-center gap-4">
					<span class="tabular text-caption text-ink-soft">{formatDate(m.createdAt, 'time')}</span>
					<form method="POST" action="?/read" use:enhance>
						<input type="hidden" name="id" value={m.id} />
						<button class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux">{m.read ? 'Markeer ongelezen' : 'Markeer gelezen'}</button>
					</form>
				</span>
			</div>
			<p class="mt-2 max-w-prose whitespace-pre-line">{m.message}</p>
		</article>
	{:else}
		<EmptyState text="Geen berichten. Een rustige inbox." />
	{/each}
{:else if tab === 'brieven'}
	<div class="mt-4">
		<DataTable rows={data.subscribers} columns={subCols}>
			{#snippet cell(r, col)}
				{#if col.key === 'email'}{r.email}{:else if col.key === 'status'}<StatusBadge status={r.status === 'confirmed' ? 'confirmed' : 'pending'} />{:else}{formatDate(r.createdAt, 'short')}{/if}
			{/snippet}
		</DataTable>
	</div>
{:else}
	<div class="mt-4">
		<DataTable rows={data.contacts} columns={conCols}>
			{#snippet cell(r, col)}
				{#if col.key === 'email'}{r.name || '—'}<span class="block text-caption text-ink-soft">{r.email}</span>
				{:else if col.key === 'lists'}<span class="flex flex-wrap gap-1">{#each r.lists as l (l)}<Tag>{l}</Tag>{/each}</span>
				{:else if col.key === 'marketingConsent'}{r.marketingConsent ? 'Ja' : 'Nee'}
				{:else}{formatDate(r.updatedAt, 'short')}{/if}
			{/snippet}
		</DataTable>
	</div>
{/if}
