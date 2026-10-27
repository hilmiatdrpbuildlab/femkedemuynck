<!-- Pill: the badge from Femke's 2026 pages. Spaced caps on a full-round shape. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	type Tone = 'bordeaux' | 'hemel' | 'ivoire' | 'outline' | 'outline-paper';
	let { tone = 'bordeaux', children, class: klass = '' }: { tone?: Tone; children: Snippet; class?: string } = $props();
	const tones: Record<Tone, string> = {
		bordeaux: 'bg-bordeaux text-paper',
		hemel: 'bg-hemel text-espresso',
		ivoire: 'bg-ivoire text-bordeaux',
		outline: 'border border-bordeaux text-bordeaux',
		'outline-paper': 'border border-bordeaux bg-paper text-bordeaux'
	};
</script>

<span class={cn('inline-flex items-center rounded-full px-3.5 py-1.5 font-sans text-[0.6875rem] leading-none font-medium tracking-[0.22em] uppercase', tones[tone], klass)}>
	{@render children()}
</span>
