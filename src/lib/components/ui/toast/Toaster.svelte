<script lang="ts">
	import { dismiss, toasts } from './toast.svelte';
</script>

<div class="pointer-events-none fixed bottom-4 left-4 z-50 flex max-w-[min(26rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
	{#each toasts.items as t (t.id)}
		<div
			class="pointer-events-auto flex items-start gap-3 bg-ivoire px-4 py-3 text-ui text-espresso shadow-paper"
			class:border-l={t.tone === 'error'}
			class:border-bordeaux={t.tone === 'error'}
			role={t.tone === 'error' ? 'alert' : 'status'}
		>
			<span class="mt-0.5 text-bordeaux" aria-hidden="true">{t.tone === 'error' ? '◆' : '◇'}</span>
			<p class="flex-1">{t.message}</p>
			<button type="button" class="cursor-pointer text-bordeaux opacity-70 hover:opacity-100" aria-label="Sluiten" onclick={() => dismiss(t.id)}>×</button>
		</div>
	{/each}
</div>
