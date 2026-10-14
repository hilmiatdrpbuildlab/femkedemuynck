<!-- Square checkbox, Bordeaux hairline; checked = filled Bordeaux with an Ivoire tick. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils';

	let {
		checked = $bindable(false),
		children,
		class: klass = '',
		...rest
	}: HTMLInputAttributes & { children?: Snippet } = $props();
</script>

<label class={cn('flex cursor-pointer items-start gap-3 text-ui', klass)}>
	<span class="relative mt-0.5 inline-flex size-[18px] shrink-0">
		<input
			type="checkbox"
			bind:checked
			class="peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-none border border-bordeaux bg-paper transition-colors duration-400 checked:bg-bordeaux"
			{...rest}
		/>
		<span
			class="pointer-events-none absolute top-[4px] left-[4px] hidden h-[6px] w-[10px] -rotate-45 border-b-[1.5px] border-l-[1.5px] border-ivoire peer-checked:block"
			aria-hidden="true"
		></span>
	</span>
	<span>{@render children?.()}</span>
</label>
