<!-- Signature: Allura is Femke's handwriting. Only for a name or a closing; max one moment per page. -->
<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		name = 'Femke',
		closing,
		dash = true,
		tone = 'voice',
		class: klass = ''
	}: { name?: string; closing?: string; dash?: boolean; tone?: 'voice' | 'inverse'; class?: string } = $props();
</script>

<div class={cn('flex flex-col gap-3', klass)}>
	{#if closing}<p class={tone === 'inverse' ? 'text-ivoire' : 'text-ink'}>{closing}</p>{/if}
	<p class={cn('type-signature', tone === 'inverse' && 'text-ivoire!')}>
		{#if dash}<span class="font-display text-[0.6em] not-italic">— </span>{/if}{name}
	</p>
	<svg viewBox="0 0 240 24" class="-mt-3 w-48 text-hemel" aria-hidden="true">
		<path d="M2 18 C 60 6, 140 4, 196 14 S 230 18, 238 8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
	</svg>
</div>
