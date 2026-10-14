<!--
	SectionHeader: the page's metronome. Every section opens the same way:
	numeral or eyebrow → italic H2 → epigraph → hairline.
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
		rule = true,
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

<header class={cn('flex flex-col gap-5', align === 'center' && 'items-center text-center', klass)}>
	{#if mark || eyebrow}
		<p class={cn('type-eyebrow flex items-center gap-3', inverse ? 'text-ivoire' : 'text-bordeaux')}>
			{#if mark}<span>{mark}</span>{/if}
			{#if mark && eyebrow}<span class="h-px w-6 bg-current opacity-60" aria-hidden="true"></span>{/if}
			{#if eyebrow}<span>{eyebrow}</span>{/if}
		</p>
	{/if}
	<Heading text={title} {as} role="h2" class={cn('max-w-[22ch]', inverse && 'text-ivoire!')} />
	{#if epigraph}
		<p class={cn('type-epigraph max-w-[34rem]', inverse ? 'text-ivoire/90' : 'text-ink')}>{@html inline(epigraph)}</p>
	{/if}
	{#if rule}
		<hr class={cn('mt-3 h-px w-full border-0', inverse ? 'bg-ivoire/40' : 'bg-line')} />
	{/if}
</header>
