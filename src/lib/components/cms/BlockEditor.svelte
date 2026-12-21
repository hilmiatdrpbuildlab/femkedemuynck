<!--
	Block editor. Brand-safe blocks only: every block is a designed component, so content can
	change freely while the page keeps its rhythm. Drag a block by its handle, or use ▲ ▼.
-->
<script lang="ts">
	import { blockSchemas, schemaByType, scriptMomentCount, bordeauxSurfaceCount, MAX_SCRIPT_MOMENTS, type BlockGroup } from '$lib/blocks/schema';
	import { Dialog, Icon } from '$lib/components/ui';
	import type { Block } from '$lib/types';
	import { cn } from '$lib/utils';
	import { plainText } from '$lib/utils/inline';
	import FieldInput from './FieldInput.svelte';

	type MediaOption = { id: string; url: string; alt: string; filename: string };

	let {
		blocks = $bindable([]),
		media = [],
		allowedGroups = ['Editoriaal', 'Creator', 'Overzicht', 'Academy'],
		issues = []
	}: { blocks: Block[]; media?: MediaOption[]; allowedGroups?: BlockGroup[]; issues?: Array<{ blockId: string | null; message: string }> } = $props();

	let open = $state<string | null>(null);
	let pickerOpen = $state(false);
	let insertAt = $state<number>(-1);
	let dragIndex = $state<number | null>(null);
	let overIndex = $state<number | null>(null);

	const groups = $derived(
		allowedGroups.map((g) => ({ group: g, items: blockSchemas.filter((s) => s.group === g) })).filter((g) => g.items.length)
	);
	const scripts = $derived(scriptMomentCount(blocks));
	const bordeaux = $derived(bordeauxSurfaceCount(blocks));

	function summary(b: Block): string {
		const p = b.props;
		const t = p.title ?? p.quote ?? p.label ?? p.name ?? p.body ?? '';
		return plainText(String(t)).slice(0, 70);
	}
	function newId() {
		return crypto.randomUUID();
	}
	function add(type: string) {
		const schema = schemaByType[type];
		const block: Block = { id: newId(), type, props: structuredClone(schema.defaults) };
		const at = insertAt < 0 ? blocks.length : insertAt;
		blocks = [...blocks.slice(0, at), block, ...blocks.slice(at)];
		pickerOpen = false;
		open = block.id;
	}
	function move(from: number, to: number) {
		if (to < 0 || to >= blocks.length || from === to) return;
		const arr = blocks.slice();
		const [b] = arr.splice(from, 1);
		arr.splice(to, 0, b);
		blocks = arr;
	}
	function duplicate(i: number) {
		const copy = { ...structuredClone($state.snapshot(blocks[i])), id: newId() } as Block;
		blocks = [...blocks.slice(0, i + 1), copy, ...blocks.slice(i + 1)];
	}
	function remove(i: number) {
		blocks = blocks.filter((_, j) => j !== i);
	}
	function setProp(i: number, key: string, v: unknown) {
		const arr = blocks.slice();
		arr[i] = { ...arr[i], props: { ...arr[i].props, [key]: v } };
		blocks = arr;
	}
	const issuesFor = (id: string) => issues.filter((x) => x.blockId === id);
</script>

<div class="flex flex-col gap-3">
	{#if scripts > MAX_SCRIPT_MOMENTS}
		<p class="border-l border-bordeaux bg-ivoire px-4 py-3 text-ui" role="status">
			<span class="text-bordeaux">◆</span> Deze pagina heeft {scripts} Allura-momenten. Houd het bij {MAX_SCRIPT_MOMENTS}: een naam, een groet, een woord.
		</p>
	{/if}
	{#if bordeaux > 1}
		<p class="border-l border-bordeaux bg-ivoire px-4 py-3 text-ui" role="status">
			<span class="text-bordeaux">◇</span> Er staan {bordeaux} Bordeaux-vlakken op deze pagina. Eén volle Bordeaux-sectie per pagina houdt het ritme rustig.
		</p>
	{/if}

	<ol class="flex flex-col gap-2">
		{#each blocks as block, i (block.id)}
			{@const schema = schemaByType[block.type]}
			{@const blockIssues = issuesFor(block.id)}
			<li
				class={cn(
					'border bg-paper transition-colors duration-400',
					open === block.id ? 'border-bordeaux' : 'border-line-soft',
					overIndex === i && dragIndex !== null && dragIndex !== i && 'border-t-2 border-t-bordeaux'
				)}
				ondragover={(e) => {
					e.preventDefault();
					overIndex = i;
				}}
				ondrop={(e) => {
					e.preventDefault();
					if (dragIndex !== null) move(dragIndex, i);
					dragIndex = overIndex = null;
				}}
			>
				<div class="flex items-center gap-2 px-2 py-2">
					<span
						draggable="true"
						role="button"
						tabindex="-1"
						aria-label="Versleep blok"
						class="cursor-grab p-1 text-ink-soft hover:text-bordeaux"
						ondragstart={(e) => {
							dragIndex = i;
							e.dataTransfer?.setData('text/plain', block.id);
						}}
						ondragend={() => (dragIndex = overIndex = null)}><Icon name="grip" size={16} /></span
					>
					<button type="button" class="flex min-w-0 flex-1 cursor-pointer items-baseline gap-3 text-left" onclick={() => (open = open === block.id ? null : block.id)} aria-expanded={open === block.id}>
						<span class="tabular text-caption text-ink-soft">{String(i + 1).padStart(2, '0')}</span>
						<span class="type-eyebrow shrink-0 text-bordeaux">{schema?.label ?? block.type}</span>
						<span class="truncate font-display text-base text-espresso italic">{summary(block)}</span>
						{#if blockIssues.length}<span class="shrink-0 text-bordeaux" title={blockIssues[0].message}>◆</span>{/if}
					</button>
					<span class="flex shrink-0 items-center gap-2 text-caption">
						<button type="button" class="cursor-pointer px-1 text-bordeaux disabled:opacity-30" disabled={i === 0} onclick={() => move(i, i - 1)} aria-label="Blok omhoog">▲</button>
						<button type="button" class="cursor-pointer px-1 text-bordeaux disabled:opacity-30" disabled={i === blocks.length - 1} onclick={() => move(i, i + 1)} aria-label="Blok omlaag">▼</button>
						<button type="button" class="type-eyebrow hidden cursor-pointer px-1 text-ink-soft hover:text-bordeaux sm:inline" onclick={() => duplicate(i)}>Kopie</button>
						<button type="button" class="type-eyebrow cursor-pointer px-1 text-ink-soft hover:text-bordeaux" onclick={() => remove(i)}>Wis</button>
					</span>
				</div>
				{#if open === block.id && schema}
					<div class="flex flex-col gap-4 border-t border-line-soft bg-wash/50 px-4 py-4">
						<p class="text-caption text-ink-soft">{schema.description}</p>
						{#each blockIssues as issue, k (k)}<p class="text-small text-bordeaux">◆ {issue.message}</p>{/each}
						{#each schema.fields as field (field.key)}
							<FieldInput {field} bind:value={() => block.props[field.key], (v) => setProp(i, field.key, v)} {media} idPrefix={block.id} />
						{/each}
						<button
							type="button"
							class="type-eyebrow self-start cursor-pointer text-ink-soft hover:text-bordeaux"
							onclick={() => {
								insertAt = i + 1;
								pickerOpen = true;
							}}>+ Blok hieronder invoegen</button
						>
					</div>
				{/if}
			</li>
		{/each}
	</ol>

	{#if !blocks.length}
		<p class="py-8 text-center font-display text-xl text-ink-soft italic">Nog geen blokken. Begin met een hero of een sectiekop.</p>
	{/if}

	<button
		type="button"
		class="flex h-12 cursor-pointer items-center justify-center gap-2 border border-dashed border-bordeaux/50 text-bordeaux transition-colors duration-400 hover:border-bordeaux hover:bg-wash"
		onclick={() => {
			insertAt = -1;
			pickerOpen = true;
		}}
	>
		<Icon name="plus" size={16} /><span class="type-eyebrow">Blok toevoegen</span>
	</button>
</div>

<Dialog bind:open={pickerOpen} title="Kies een blok">
	<div class="flex flex-col gap-6">
		{#each groups as g (g.group)}
			<div>
				<p class="type-eyebrow text-bordeaux">{g.group}</p>
				<ul class="mt-2 grid gap-2 sm:grid-cols-2">
					{#each g.items as s (s.type)}
						<li>
							<button type="button" class="h-full w-full cursor-pointer border border-line-soft p-3 text-left transition-colors duration-400 hover:border-bordeaux hover:bg-wash" onclick={() => add(s.type)}>
								<span class="block font-display text-lg text-bordeaux italic">{s.label}</span>
								<span class="mt-1 block text-caption text-ink-soft">{s.description}</span>
							</button>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</Dialog>
