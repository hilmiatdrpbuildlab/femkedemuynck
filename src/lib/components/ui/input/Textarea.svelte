<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils';
	import { fieldBase } from './styles';

	let { value = $bindable(), class: klass = '', rows = 5, ...rest }: HTMLTextareaAttributes = $props();
</script>

<textarea bind:value {rows} class={cn(fieldBase, 'py-3 leading-relaxed', klass)} {...rest}></textarea>
