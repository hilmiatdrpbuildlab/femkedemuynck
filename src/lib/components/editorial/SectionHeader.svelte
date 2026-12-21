<!--
	SectionHeader: her sales page's head-block. Eyebrow → big italic H2 (script accent on *word*) → muted 17.5px intro.
	Centered: max 860px, gap 16. The hairline under it is opt-in (rule).
-->
<script lang="ts">
	import { cn } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import Heading from './Heading.svelte';

	let {
		mark,
		eyebrow,
		title,
		epigraph,
		align = 'left',
		tone = 'voice',
		rule = false,
		as = 'h2',
		class: klass = ''
	}: {
		mark?: string;
		eyebrow?: string;
		title: string;
		epigraph?: string;
		align?: 'left' | 'center';
		tone?: 'voice' | 'inverse';
		rule?: boolean;
		as?: string;
		class?: string;
	} = $props();

	const inverse = $derived(tone === 'inverse');
</script>

<header class={cn('flex flex-col gap-4', align === 'center' && 'mx-auto max-w-[860px] items-center text-center', klass)}>
	{#if mark || eyebrow}
		<p class={cn('type-eyebrow flex items-center gap-3', inverse ? 'text-rose' : 'text-bordeaux')}>
			{#if mark}<span>{mark}</span>{/if}
			{#if mark && eyebrow}<span class="h-px w-6 bg-current opacity-60" aria-hidden="true"></span>{/if}
			{#if eyebrow}<span>{eyebrow}</span>{/if}
		</p>
	{/if}
	<Heading text={title} {as} role="h2" class={cn('max-w-[20ch]', inverse && 'text-paper!')} />
	{#if epigraph}
		<p class={cn('max-w-[60ch] text-[17.5px] leading-[1.65]', inverse ? 'text-paper/90' : 'text-ink-soft')}>{@html inline(epigraph)}</p>
	{/if}
	{#if rule}
		<hr class={cn('mt-3 h-px w-full border-0', inverse ? 'bg-paper/30' : 'bg-line-soft')} />
	{/if}
</header>
