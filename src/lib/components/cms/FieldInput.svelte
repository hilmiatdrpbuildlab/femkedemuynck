<!--
	One schema field → one control. No colour picker, no font-size control:
	allowed marks are italic (*…*) and link ([tekst](/pad)) only.
-->
<script lang="ts">
	import type { Field } from '$lib/blocks/schema';
	import { Select } from '$lib/components/ui';
	import { fieldBase } from '$lib/components/ui/input/styles';
	import { cn } from '$lib/utils';
	import FieldInput from './FieldInput.svelte';

	type MediaOption = { id: string; url: string; alt: string; filename: string };

	let {
		field,
		value = $bindable(),
		media = [],
		idPrefix
	}: { field: Field; value: unknown; media?: MediaOption[]; idPrefix: string } = $props();

	const id = $derived(`${idPrefix}-${field.key}`);
	const input = cn(fieldBase, 'h-10 text-ui');
	const area = cn(fieldBase, 'py-2 text-ui leading-relaxed');

	function emptyItem() {
		return Object.fromEntries((field.fields ?? []).map((f) => [f.key, f.kind === 'boolean' ? false : '']));
	}
	const items = $derived(Array.isArray(value) ? (value as Record<string, unknown>[]) : []);
	// Long lists (a video library) fold each item to one line; short ones stay open.
	const folded = $derived(items.length > 6);
	const itemTitle = (item: Record<string, unknown>) => String(item[field.fields?.[0]?.key ?? ''] ?? '').slice(0, 60);

	function move(i: number, d: -1 | 1) {
		const arr = items.slice();
		const j = i + d;
		if (j < 0 || j >= arr.length) return;
		[arr[i], arr[j]] = [arr[j], arr[i]];
		value = arr;
	}
</script>

<div class="flex flex-col gap-1.5">
	{#if field.kind !== 'boolean'}
		<label for={id} class="type-eyebrow flex items-baseline justify-between gap-3 text-bordeaux">
			<span>{field.label}{#if field.required}<span class="text-ink-soft"> *</span>{/if}</span>
		</label>
	{/if}

	{#if field.kind === 'text'}
		<input {id} class={input} value={String(value ?? '')} oninput={(e) => (value = e.currentTarget.value)} />
	{:else if field.kind === 'heading'}
		<input {id} class={cn(input, 'font-display text-lg italic')} value={String(value ?? '')} oninput={(e) => (value = e.currentTarget.value)} />
	{:else if field.kind === 'rich' || field.kind === 'textarea'}
		<textarea {id} rows={field.kind === 'rich' ? 5 : 3} class={area} value={String(value ?? '')} oninput={(e) => (value = e.currentTarget.value)}></textarea>
	{:else if field.kind === 'select'}
		<Select {id} options={field.options ?? []} value={String(value ?? '')} onchange={(e) => (value = (e.currentTarget as HTMLSelectElement).value)} class="[&_select]:h-10 [&_select]:text-ui" />
	{:else if field.kind === 'boolean'}
		<label class="flex cursor-pointer items-center gap-3 py-1 text-ui">
			<input
				{id}
				type="checkbox"
				checked={value === true}
				onchange={(e) => (value = e.currentTarget.checked)}
				class="size-4 cursor-pointer appearance-none rounded-none border border-bordeaux bg-paper checked:bg-bordeaux checked:shadow-[inset_0_0_0_3px_var(--color-paper)]"
			/>
			{field.label}
		</label>
	{:else if field.kind === 'media'}
		<div class="flex items-center gap-3">
			<select {id} class={cn(input, 'flex-1 cursor-pointer')} value={String(value ?? '')} onchange={(e) => (value = e.currentTarget.value)}>
				<option value="">Geen beeld (Hemel-strepen)</option>
				{#each media as m (m.id)}<option value={m.id}>{m.filename} · {m.alt}</option>{/each}
			</select>
			{#if value && media.find((m) => m.id === value)}
				<img src={media.find((m) => m.id === value)!.url} alt="" class="size-10 border border-line-soft object-cover" />
			{/if}
		</div>
		{#if !media.length}<p class="text-caption text-ink-soft">Nog geen beelden. Upload ze in <a class="link-quiet" href="/admin/media">Media</a>.</p>{/if}
	{:else if field.kind === 'image'}
		{@const picked = media.find((m) => m.id === value)}
		{@const url = picked ? picked.url : /^https?:/.test(String(value ?? '')) ? String(value) : ''}
		<div class="flex items-center gap-3">
			<div class="flex flex-1 flex-col gap-2">
				<select {id} class={cn(input, 'cursor-pointer')} value={picked ? String(value) : ''} onchange={(e) => (value = e.currentTarget.value)}>
					<option value="">Uit de mediabibliotheek…</option>
					{#each media as m (m.id)}<option value={m.id}>{m.filename} · {m.alt}</option>{/each}
				</select>
				<input
					class={input}
					placeholder="…of plak een URL (https://)"
					value={picked ? '' : String(value ?? '')}
					oninput={(e) => (value = e.currentTarget.value.trim())}
					aria-label="{field.label}: URL"
				/>
			</div>
			{#if url}<img src={url} alt="" class="size-12 rounded-sm border border-line-soft bg-paper object-contain" />{/if}
		</div>
	{:else if field.kind === 'strings'}
		<textarea
			{id}
			rows={5}
			class={area}
			value={Array.isArray(value) ? (value as string[]).join('\n') : ''}
			oninput={(e) => (value = e.currentTarget.value.split('\n'))}
		></textarea>
		<p class="text-caption text-ink-soft">Eén per regel.</p>
	{:else if field.kind === 'list'}
		<ol class="flex flex-col gap-3">
			{#each items as item, i (i)}
				<li class="border border-line-soft bg-paper p-3">
					<details open={!folded}>
					<summary class="mb-2 flex cursor-pointer list-none items-center justify-between gap-3">
						<span class="type-eyebrow truncate text-ink-soft">{field.itemLabel ?? 'item'} {i + 1}{#if folded && itemTitle(item)} · <span class="text-bordeaux">{itemTitle(item)}</span>{/if}</span>
						<span class="flex gap-3 text-caption">
							<button type="button" class="cursor-pointer text-bordeaux disabled:opacity-30" disabled={i === 0} onclick={() => move(i, -1)} aria-label="Omhoog">▲</button>
							<button type="button" class="cursor-pointer text-bordeaux disabled:opacity-30" disabled={i === items.length - 1} onclick={() => move(i, 1)} aria-label="Omlaag">▼</button>
							<button type="button" class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux" onclick={() => (value = items.filter((_, j) => j !== i))}>Verwijder</button>
						</span>
					</summary>
					<div class="flex flex-col gap-3">
						{#each field.fields ?? [] as sub (sub.key)}
							<FieldInput
								field={sub}
								bind:value={
									() => item[sub.key],
									(v) => {
										const arr = items.slice();
										arr[i] = { ...arr[i], [sub.key]: v };
										value = arr;
									}
								}
								{media}
								idPrefix="{id}-{i}"
							/>
						{/each}
					</div>
					</details>
				</li>
			{/each}
		</ol>
		<button type="button" class="type-eyebrow self-start cursor-pointer border-b border-bordeaux pb-0.5 text-bordeaux" onclick={() => (value = [...items, emptyItem()])}>
			+ {field.itemLabel ?? 'item'} toevoegen
		</button>
	{/if}

	{#if field.hint}<p class="text-caption text-ink-soft">{field.hint}</p>{/if}
</div>
