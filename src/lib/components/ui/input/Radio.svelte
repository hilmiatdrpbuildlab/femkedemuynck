<!-- Radio: a diamond, not a dot. Selected = filled Bordeaux ◆, unselected = outline ◇. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils';

	let {
		group = $bindable(),
		value,
		children,
		class: klass = '',
		...rest
	}: HTMLInputAttributes & { children?: Snippet; group?: unknown } = $props();
</script>

<label class={cn('flex cursor-pointer items-center gap-3 text-ui', klass)}>
	<span class="relative inline-flex size-[14px] shrink-0 items-center justify-center">
		<input
			type="radio"
			bind:group
			{value}
			class="peer absolute inset-0 m-0 rotate-45 cursor-pointer appearance-none rounded-none border border-bordeaux bg-paper transition-colors duration-400 checked:bg-bordeaux"
			{...rest}
		/>
	</span>
	<span>{@render children?.()}</span>
</label>
