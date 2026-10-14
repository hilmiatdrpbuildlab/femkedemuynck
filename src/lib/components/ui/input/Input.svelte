<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils';
	import { fieldBase, fieldUnderline } from './styles';

	let {
		value = $bindable(),
		underline = false,
		class: klass = '',
		...rest
	}: HTMLInputAttributes & { underline?: boolean } = $props();
</script>

<input bind:value class={cn(underline ? fieldUnderline : cn(fieldBase, 'h-12'), klass)} {...rest} />
