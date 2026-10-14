<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import ProgressLine from '$lib/components/academy/ProgressLine.svelte';
	import ConfirmDialog from '$lib/components/cms/ConfirmDialog.svelte';
	import DataTable from '$lib/components/cms/DataTable.svelte';
	import EmptyState from '$lib/components/cms/EmptyState.svelte';
	import FilterBar from '$lib/components/cms/FilterBar.svelte';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import type { Column } from '$lib/components/cms/types';
	import { Button, Dialog, Link, StatusBadge, toast } from '$lib/components/ui';
	import { cn, formatDate, roman } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	type Row = (typeof data.users)[number];

	let query = $state('');
	let filters = $state<Record<string, string>>({});
	let tab = $state<'profiel' | 'inschrijving' | 'betalingen' | 'voortgang' | 'notities'>('profiel');
	let deleteOpen = $state(false);
	const open = $derived(!!data.detail);

	const rows = $derived(
		data.users.filter(
			(u) =>
				(!query || `${u.name} ${u.email}`.toLowerCase().includes(query.toLowerCase())) &&
				(!filters.role || u.role === filters.role) &&
				(!filters.access || u.access === filters.access)
		)
	);
	const columns: Column<Row>[] = [
		{ key: 'name', label: 'Naam', sortable: true },
		{ key: 'role', label: 'Rol', sortable: true },
		{ key: 'access', label: 'Toegang', sortable: true },
		{ key: 'progress', label: 'Voortgang', sortable: true, value: (r) => r.progress },
		{ key: 'lastSeen', label: 'Laatst actief', sortable: true, align: 'right', value: (r) => r.lastSeen ?? '' }
	];
	const roleLabel: Record<string, string> = { admin: 'Beheerder', editor: 'Redacteur', student: 'Student' };

	function show(id: string | null) {
		const u = new URL(page.url.href);
		if (id) u.searchParams.set('user', id);
		else u.searchParams.delete('user');
		tab = 'profiel';
		goto(u, { reset: false });
	}
</script>

<svelte:head><title>Gebruikers · Beheer</title></svelte:head>

<PageHeader eyebrow="Academy" title="Gebruikers" description="Studenten, redacteurs en beheerders. Klik op een naam voor het volledige profiel." />

<FilterBar
	bind:query
	bind:values={filters}
	filters={[
		{ key: 'role', label: 'Rol', options: [{ value: 'student', label: 'Student' }, { value: 'editor', label: 'Redacteur' }, { value: 'admin', label: 'Beheerder' }] },
		{ key: 'access', label: 'Toegang', options: [{ value: 'active', label: 'Actief' }, { value: 'paused', label: 'Gepauzeerd' }, { value: 'revoked', label: 'Ingetrokken' }, { value: 'none', label: 'Geen' }] }
	]}
	placeholder="Zoek op naam of e-mail…"
/>

<DataTable {rows} {columns}>
	{#snippet cell(r, col)}
		{#if col.key === 'name'}
			<button type="button" class="cursor-pointer text-left hover:text-bordeaux" onclick={() => show(r.id)}>
				<span class="font-medium">{r.name}</span><span class="block text-caption text-ink-soft">{r.email}</span>
			</button>
		{:else if col.key === 'role'}<span class="type-eyebrow text-ink-soft">{roleLabel[r.role]}</span>
		{:else if col.key === 'access'}{#if r.role === 'student'}<StatusBadge status={r.access} />{:else}—{/if}
		{:else if col.key === 'progress'}{#if r.role === 'student'}<span class="tabular">{r.progress}%</span>{:else}—{/if}
		{:else}{formatDate(r.lastSeen, 'short')}{/if}
	{/snippet}
	{#snippet empty()}<EmptyState text="Niemand gevonden met deze filters." />{/snippet}
</DataTable>

<Dialog {open} title={data.detail?.name ?? 'Gebruiker'} variant="drawer" onclose={() => show(null)}>
	{#if data.detail}
		{@const d = data.detail}
		<div role="tablist" class="-mt-2 mb-6 flex flex-wrap gap-x-5 gap-y-2 border-b border-line-soft">
			{#each ['profiel', 'inschrijving', 'betalingen', 'voortgang', 'notities'] as t (t)}
				<button
					role="tab"
					aria-selected={tab === t}
					class={cn('type-eyebrow -mb-px cursor-pointer border-b pb-2', tab === t ? 'border-bordeaux text-bordeaux' : 'border-transparent text-ink-soft hover:text-bordeaux')}
					onclick={() => (tab = t as typeof tab)}>{t}</button
				>
			{/each}
		</div>

		{#if tab === 'profiel'}
			<dl class="grid grid-cols-[8rem_1fr] gap-y-2">
				<dt class="type-eyebrow text-bordeaux">E-mail</dt><dd>{d.email}</dd>
				<dt class="type-eyebrow text-bordeaux">Account sinds</dt><dd>{formatDate(d.createdAt)}</dd>
			</dl>
			<form
				method="POST"
				action="?/role"
				class="mt-6 flex items-end gap-3"
				use:enhance={() => async ({ result, update }) => {
					if (result.type === 'success' || result.type === 'failure') toast(String(result.data?.message ?? ''), result.type === 'failure' ? 'error' : 'info');
					await update();
				}}
			>
				<input type="hidden" name="id" value={d.id} />
				<label class="flex flex-col gap-1.5">
					<span class="type-eyebrow text-bordeaux">Rol</span>
					<select name="role" value={d.role} class="h-10 cursor-pointer rounded-xs border border-line-soft bg-paper px-3 focus:border-bordeaux focus:outline-none">
						<option value="student">Student</option><option value="editor">Redacteur</option><option value="admin">Beheerder</option>
					</select>
				</label>
				<Button type="submit" variant="secondary" size="sm">Wijzig rol</Button>
			</form>
			{#if d.id !== data.me}
				<div class="mt-10 border-t border-line-soft pt-4">
					<button type="button" class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux" onclick={() => (deleteOpen = true)}>Verwijder deze gebruiker</button>
				</div>
			{/if}
		{:else if tab === 'inschrijving'}
			{#each d.enrolments as e (e.id)}
				<div class="flex items-center justify-between border-b border-line-soft py-3">
					<span>The Paid Creator Academy · sinds {formatDate(e.grantedAt)}</span>
					<StatusBadge status={e.access} />
				</div>
			{:else}<p class="text-ink-soft">Geen inschrijvingen.</p>{/each}
		{:else if tab === 'betalingen'}
			{#each d.orders as o (o.id)}
				<div class="mb-6">
					<div class="flex items-center justify-between">
						<Link href="/admin/bestellingen/{o.id}">{o.number}</Link>
						<StatusBadge status={o.status} />
					</div>
					<p class="tabular text-caption text-ink-soft">{o.plan} · {o.paid} van {o.total}</p>
					<ul class="mt-2">
						{#each o.payments as p (p.id)}
							<li class="tabular flex justify-between border-b border-line-soft py-1.5 text-caption">
								<span>Termijn {p.sequence} · {formatDate(p.paidAt, 'short')}</span><span>{p.gross}</span><StatusBadge status={p.status} />
							</li>
						{/each}
					</ul>
				</div>
			{:else}<p class="text-ink-soft">Geen bestellingen.</p>{/each}
		{:else if tab === 'voortgang'}
			<ProgressLine done={d.outline.done} total={d.outline.total} label="{d.outline.done} van {d.outline.total} lessen afgerond" />
			<ul class="mt-6">
				{#each d.outline.modules as m (m.id)}
					<li class="flex items-baseline gap-3 border-b border-line-soft py-2">
						<span class="w-8 font-display text-lg text-bordeaux italic">{roman(m.position)}</span>
						<span class="flex-1">{m.title}</span>
						<span class="tabular text-caption text-ink-soft">{m.done}/{m.lessons.length}</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="mb-4 text-caption text-ink-soft">Notities zijn privé voor de student. Alleen zichtbaar voor beheerders, voor support.</p>
			{#each d.notes as n, i (i)}
				<article class="mb-4 border-l border-hemel pl-4">
					<p class="type-eyebrow text-bordeaux">{n.lesson}</p>
					<p class="mt-1 whitespace-pre-line">{n.body}</p>
					<p class="text-caption text-ink-soft">{formatDate(n.updatedAt, 'time')}</p>
				</article>
			{:else}<p class="text-ink-soft">Geen notities.</p>{/each}
		{/if}

		<ConfirmDialog
			bind:open={deleteOpen}
			title="Gebruiker verwijderen"
			message="Je verwijdert {d.name} ({d.email}): account, voortgang en notities. Bestellingen blijven geanonimiseerd bewaard."
			action="?/delete"
			fields={{ id: d.id }}
			confirmLabel="Verwijder gebruiker"
			typeToConfirm={d.email}
			onresult={(ok, msg) => {
				toast(msg ?? '', ok ? 'info' : 'error');
				if (ok) show(null);
			}}
		/>
	{/if}
</Dialog>
