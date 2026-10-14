<!-- CMS page header: Cormorant only for page titles (and empty states). -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, eyebrow, description, actions }: { title: string; eyebrow?: string; description?: string; actions?: Snippet } = $props();
</script>

<header class="flex flex-col gap-4 border-b border-line-soft pb-5 sm:flex-row sm:items-end sm:justify-between">
	<div>
		{#if eyebrow}<p class="type-eyebrow text-bordeaux">{eyebrow}</p>{/if}
		<h1 class="mt-1 font-display text-[2.25rem] leading-tight font-light text-bordeaux italic">{title}</h1>
		{#if description}<p class="mt-1 max-w-2xl text-ui text-ink-soft">{description}</p>{/if}
	</div>
	{#if actions}<div class="flex flex-wrap items-center gap-3">{@render actions()}</div>{/if}
</header>
