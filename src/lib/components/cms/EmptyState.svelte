<!-- EmptyState: one italic line and one action. -->
<script lang="ts">
	import { Button } from '$lib/components/ui';

	let { text, actionLabel, href }: { text: string; actionLabel?: string; href?: string } = $props();
</script>

<div class="flex flex-col items-center gap-4 py-10 text-center">
	<p class="font-display text-2xl text-ink-soft italic">{text}</p>
	{#if actionLabel && href}<Button {href} variant="secondary" size="sm">{actionLabel}</Button>{/if}
</div>
