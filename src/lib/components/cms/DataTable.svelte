<!--
	DataTable: eyebrow column headers, hairline row rules (no zebra), hover = bg-wash, sticky header,
	tabular numerals, row selection with square checkboxes. Sorting is client-side.
-->
<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';
	import type { Column } from './types';


	let {
		rows,
		columns,
		cell,
		selectable = false,
		selected = $bindable([]),
		href,
		empty
	}: {
		rows: T[];
		columns: Column<T>[];
		cell: Snippet<[T, Column<T>]>;
		selectable?: boolean;
		selected?: string[];
		href?: (row: T) => string;
		empty?: Snippet;
	} = $props();

	let sortKey = $state<string | null>(null);
	let sortDir = $state<1 | -1>(1);

	const sorted = $derived.by(() => {
		if (!sortKey) return rows;
		const col = columns.find((c) => c.key === sortKey);
		const get = col?.value ?? ((r: T) => String((r as Record<string, unknown>)[sortKey!] ?? ''));
		return rows.slice().sort((a, b) => {
			const x = get(a);
			const y = get(b);
			return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'nl')) * sortDir;
		});
	});
	const allSelected = $derived(rows.length > 0 && selected.length === rows.length);

	function toggleSort(key: string) {
		if (sortKey === key) sortDir = sortDir === 1 ? -1 : 1;
		else {
			sortKey = key;
			sortDir = 1;
		}
	}
	function toggleAll() {
		selected = allSelected ? [] : rows.map((r) => r.id);
	}
	function toggle(id: string) {
		selected = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
	}
	const box =
		'size-4 cursor-pointer appearance-none rounded-none border border-bordeaux bg-paper checked:bg-bordeaux checked:shadow-[inset_0_0_0_3px_var(--color-paper)]';
</script>

<div class="overflow-x-auto border-t border-line">
	<table class="tabular w-full min-w-[40rem] border-collapse text-ui">
		<thead class="sticky top-0 z-10 bg-paper">
			<tr class="border-b border-line">
				{#if selectable}
					<th class="w-10 py-3 pl-2 text-left">
						<input type="checkbox" class={box} checked={allSelected} onchange={toggleAll} aria-label="Selecteer alles" />
					</th>
				{/if}
				{#each columns as col (col.key)}
					<th
						class={cn('type-eyebrow py-3 pr-4 font-medium text-bordeaux', col.align === 'right' ? 'text-right' : 'text-left')}
						style={col.width ? `width:${col.width}` : undefined}
						aria-sort={sortKey === col.key ? (sortDir === 1 ? 'ascending' : 'descending') : undefined}
					>
						{#if col.sortable}
							<button type="button" class="type-eyebrow inline-flex cursor-pointer items-center gap-1.5" onclick={() => toggleSort(col.key)}>
								{col.label}<span class="text-[0.6rem] opacity-70" aria-hidden="true">{sortKey === col.key ? (sortDir === 1 ? '▲' : '▼') : '◇'}</span>
							</button>
						{:else}{col.label}{/if}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each sorted as row (row.id)}
				<tr class={cn('border-b border-line-soft transition-colors duration-400 hover:bg-wash', selected.includes(row.id) && 'bg-wash')}>
					{#if selectable}
						<td class="py-3 pl-2">
							<input type="checkbox" class={box} checked={selected.includes(row.id)} onchange={() => toggle(row.id)} aria-label="Selecteer rij" />
						</td>
					{/if}
					{#each columns as col, ci (col.key)}
						<td class={cn('py-3 pr-4 align-middle', col.align === 'right' && 'text-right')}>
							{#if href && ci === 0}
								<a href={href(row)} class="block hover:text-bordeaux">{@render cell(row, col)}</a>
							{:else}
								{@render cell(row, col)}
							{/if}
						</td>
					{/each}
				</tr>
			{:else}
				<tr><td colspan={columns.length + (selectable ? 1 : 0)} class="py-10">{@render empty?.()}</td></tr>
			{/each}
		</tbody>
	</table>
</div>
