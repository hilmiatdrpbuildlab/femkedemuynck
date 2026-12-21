<!--
	Accordion: native <details> rows divided by hairlines; a "+" in a 36px circle turns 135° when open (her FAQ).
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

<div class={cn('border-t border-line-soft', klass)}>
	{#each items as item, i (item.id)}
		<details class="group border-b border-line-soft" open={item.open} {name}>
			<summary
				class="flex cursor-pointer list-none items-center justify-between gap-6 py-[22px] transition-colors duration-300 hover:text-bordeaux [&::-webkit-details-marker]:hidden"
			>
				<div class="min-w-0 flex-1">{@render summary(item, i)}</div>
				<span
					class="relative size-9 shrink-0 rounded-full border border-bordeaux text-bordeaux transition-transform duration-[350ms] ease-quiet group-open:rotate-[135deg]"
					aria-hidden="true"
				>
					<span class="absolute top-1/2 left-1/2 h-px w-3 -translate-x-1/2 bg-current"></span>
					<span class="absolute top-1/2 left-1/2 h-3 w-px -translate-y-1/2 bg-current"></span>
				</span>
			</summary>
			<div class="pr-0 pb-6 text-[0.96875rem] text-ink-soft sm:pr-14">{@render content(item, i)}</div>
		</details>
	{/each}
</div>
