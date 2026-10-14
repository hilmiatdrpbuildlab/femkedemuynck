<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils';
	import { fieldBase } from './styles';

	let {
		value = $bindable(),
		options,
		class: klass = '',
		...rest
	}: HTMLSelectAttributes & { options: Array<{ value: string; label: string }> } = $props();
</script>

<div class={cn('relative', klass)}>
	<select bind:value class={cn(fieldBase, 'h-12 cursor-pointer appearance-none pr-10')} {...rest}>
		{#each options as o (o.value)}
			<option value={o.value}>{o.label}</option>
		{/each}
	</select>
	<span
		class="pointer-events-none absolute top-1/2 right-4 size-1.5 -translate-y-1/2 rotate-45 border-r border-b border-bordeaux"
		aria-hidden="true"
	></span>
</div>
