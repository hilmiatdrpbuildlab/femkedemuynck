<!--
	Field: label (an eyebrow above the field) + control + hint + error.
	Errors are written softly, in Bordeaux DM Sans 13px with a ◆. Never red.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	let {
		label,
		for: forId,
		hint,
		error,
		optional = false,
		children,
		class: klass = ''
	}: {
		label: string;
		for?: string;
		hint?: string;
		error?: string | null;
		optional?: boolean;
		children: Snippet;
		class?: string;
	} = $props();
</script>

<div class={cn('flex flex-col gap-2', klass)}>
	<label for={forId} class="type-eyebrow flex items-baseline justify-between text-bordeaux">
		<span>{label}</span>
		{#if optional}<span class="text-ink-soft tracking-[0.18em] normal-case">optioneel</span>{/if}
	</label>
	{@render children()}
	{#if error}
		<p class="flex items-start gap-2 text-small text-bordeaux" role="alert">
			<span aria-hidden="true">◆</span><span>{error}</span>
		</p>
	{:else if hint}
		<p class="text-small text-ink-soft">{hint}</p>
	{/if}
</div>
