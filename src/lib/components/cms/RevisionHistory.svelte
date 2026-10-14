<!-- RevisionHistory: timeline with hairline connectors, a restore button per version. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '$app/forms';
	import { formatDate } from '$lib/utils';

	let {
		revisions,
		submit
	}: {
		revisions: Array<{ id: string; note: string; createdAt: string; author: string; blocks: number }>;
		submit?: SubmitFunction;
	} = $props();
</script>

<ol class="relative ml-1.5 border-l border-line">
	{#each revisions as r, i (r.id)}
		<li class="relative pb-6 pl-6">
			<span class="absolute top-1.5 -left-[4.5px] size-2 rotate-45 {i === 0 ? 'bg-bordeaux' : 'border border-bordeaux bg-paper'}" aria-hidden="true"></span>
			<p class="font-display text-lg text-bordeaux italic">{r.note}</p>
			<p class="text-caption text-ink-soft">{formatDate(r.createdAt, 'time')} · {r.author} · {r.blocks} blokken</p>
			{#if i > 0}
				<form method="POST" action="?/restore" use:enhance={submit} class="mt-2">
					<input type="hidden" name="revision" value={r.id} />
					<button type="submit" class="type-eyebrow cursor-pointer border-b border-bordeaux pb-0.5 text-bordeaux hover:border-transparent">Zet deze versie terug</button>
				</form>
			{:else}
				<p class="type-eyebrow mt-2 text-ink-soft">Huidige versie</p>
			{/if}
		</li>
	{:else}
		<li class="pl-6 text-ink-soft">Nog geen versies.</li>
	{/each}
</ol>
