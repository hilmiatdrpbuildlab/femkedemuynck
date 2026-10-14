<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	let {
		size = 'page',
		as = 'div',
		children,
		class: klass = ''
	}: { size?: 'prose' | 'page' | 'wide'; as?: string; children: Snippet; class?: string } = $props();

	const sizes = { prose: 'max-w-prose', page: 'max-w-page', wide: 'max-w-wide' };
</script>

<svelte:element this={as} class={cn('mx-auto w-full px-gutter', sizes[size], klass)}>{@render children()}</svelte:element>
