<!--
	Accordion: native <details> rows divided by hairlines; a thin "+" rotates to "×" over 400ms.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	type Item = { id: string; open?: boolean };
	let {
		items,
		summary,
		content,
		name,
		class: klass = ''
	}: {
		items: Item[];
		summary: Snippet<[Item, number]>;
		content: Snippet<[Item, number]>;
		name?: string;
		class?: string;
	} = $props();
</script>

<div class={cn('border-t border-line', klass)}>
	{#each items as item, i (item.id)}
		<details class="group border-b border-line" open={item.open} {name}>
			<summary
				class="flex cursor-pointer list-none items-center gap-6 py-6 transition-colors duration-400 hover:bg-wash/60 [&::-webkit-details-marker]:hidden"
			>
				<div class="min-w-0 flex-1">{@render summary(item, i)}</div>
				<span
					class="relative size-4 shrink-0 text-bordeaux transition-transform duration-400 ease-quiet group-open:rotate-45"
					aria-hidden="true"
				>
					<span class="absolute top-1/2 left-0 h-px w-full bg-current"></span>
					<span class="absolute top-0 left-1/2 h-full w-px bg-current"></span>
				</span>
			</summary>
			<div class="pb-8">{@render content(item, i)}</div>
		</details>
	{/each}
</div>
