<!-- Eyebrow: DM Sans 11px caps, 0.28em tracking. Often preceded by a section mark: "§ 03 — Curriculum". -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	let {
		mark,
		tone = 'voice',
		rule = false,
		as = 'p',
		children,
		class: klass = ''
	}: {
		mark?: string;
		tone?: 'voice' | 'ink' | 'soft' | 'inverse';
		rule?: boolean;
		as?: string;
		children?: Snippet;
		class?: string;
	} = $props();

	const tones = {
		voice: 'text-bordeaux',
		ink: 'text-espresso',
		soft: 'text-ink-soft',
		inverse: 'text-ivoire'
	};
</script>

<svelte:element this={as} class={cn('type-eyebrow flex items-center gap-3', tones[tone], klass)}>
	{#if rule}<span class="h-px w-8 bg-current" aria-hidden="true"></span>{/if}
	{#if mark}<span class="opacity-80">{mark}</span><span aria-hidden="true">·</span>{/if}
	<span>{@render children?.()}</span>
</svelte:element>
