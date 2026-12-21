<!-- Tag / Badge: pill, Ivoire background, Bordeaux eyebrow text. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	let {
		tone = 'ivoire',
		children,
		onremove,
		class: klass = ''
	}: {
		tone?: 'ivoire' | 'hemel' | 'outline' | 'bordeaux';
		children: Snippet;
		onremove?: () => void;
		class?: string;
	} = $props();

	const tones = {
		ivoire: 'bg-ivoire text-bordeaux',
		hemel: 'bg-hemel text-espresso',
		outline: 'border border-line-soft text-bordeaux',
		bordeaux: 'bg-bordeaux text-ivoire'
	};
</script>

<span class={cn('type-eyebrow inline-flex items-center gap-2 rounded-full px-3 py-1 whitespace-nowrap', tones[tone], klass)}>
	{@render children()}
	{#if onremove}
		<button type="button" class="-mr-1 cursor-pointer px-1 opacity-70 hover:opacity-100" aria-label="Verwijder filter" onclick={onremove}>×</button>
	{/if}
</span>
