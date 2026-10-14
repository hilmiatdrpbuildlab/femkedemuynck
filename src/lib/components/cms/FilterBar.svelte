<!-- FilterBar: search + filter Tags that read as sentences: "Status: gepubliceerd ×". -->
<script lang="ts">
	import { Icon, Tag } from '$lib/components/ui';
	import { cn } from '$lib/utils';

	type Filter = { key: string; label: string; options: Array<{ value: string; label: string }> };

	let {
		query = $bindable(''),
		values = $bindable({}),
		filters = [],
		placeholder = 'Zoeken…'
	}: { query?: string; values?: Record<string, string>; filters?: Filter[]; placeholder?: string } = $props();

	const active = $derived(filters.filter((f) => values[f.key]));
</script>

<div class="flex flex-col gap-3 py-4">
	<div class="flex flex-wrap items-center gap-3">
		<label class="relative flex min-w-56 flex-1 items-center">
			<span class="sr-only">Zoeken</span>
			<Icon name="search" size={16} class="pointer-events-none absolute left-3 text-ink-soft" />
			<input
				type="search"
				bind:value={query}
				{placeholder}
				class="h-10 w-full rounded-xs border border-line-soft bg-paper pr-3 pl-9 text-ui focus:border-bordeaux focus:outline-none"
			/>
		</label>
		{#each filters as f (f.key)}
			<label class="flex items-center gap-2">
				<span class="type-eyebrow text-ink-soft">{f.label}</span>
				<select
					class={cn('h-10 cursor-pointer rounded-xs border border-line-soft bg-paper px-3 text-ui focus:border-bordeaux focus:outline-none')}
					value={values[f.key] ?? ''}
					onchange={(e) => (values = { ...values, [f.key]: (e.currentTarget as HTMLSelectElement).value })}
				>
					<option value="">Alle</option>
					{#each f.options as o (o.value)}<option value={o.value}>{o.label}</option>{/each}
				</select>
			</label>
		{/each}
	</div>
	{#if active.length || query}
		<div class="flex flex-wrap gap-2">
			{#if query}<Tag tone="outline" onremove={() => (query = '')}>Zoekterm: {query}</Tag>{/if}
			{#each active as f (f.key)}
				<Tag onremove={() => (values = { ...values, [f.key]: '' })}>
					{f.label}: {f.options.find((o) => o.value === values[f.key])?.label.toLowerCase()}
				</Tag>
			{/each}
		</div>
	{/if}
</div>
