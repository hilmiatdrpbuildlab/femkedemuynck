<!-- Prose: paragraphs at the reading measure (≤ 36rem), optional drop cap on the first paragraph. -->
<script lang="ts">
	import { cn } from '$lib/utils';
	import { paragraphs } from '$lib/utils/inline';

	let {
		text,
		dropCap = false,
		size = 'body',
		tone = 'ink',
		class: klass = ''
	}: { text: string; dropCap?: boolean; size?: 'body' | 'lede'; tone?: 'ink' | 'inverse'; class?: string } = $props();
</script>

<div class={cn('max-w-prose space-y-5', size === 'lede' ? 'type-lede' : 'text-body', tone === 'inverse' ? 'text-ivoire' : 'text-ink', klass)}>
	{#each paragraphs(text) as p, i (i)}
		<p class={dropCap && i === 0 ? 'drop-cap' : ''}>{@html p}</p>
	{/each}
</div>
