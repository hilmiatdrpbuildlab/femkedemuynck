<!-- Signature: Allura is Femke's handwriting. Only for a name or a closing; max one moment per page. -->
<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		name = 'Femke',
		closing,
		dash = false,
		tone = 'voice',
		class: klass = ''
	}: { name?: string; closing?: string; dash?: boolean; tone?: 'voice' | 'inverse'; class?: string } = $props();
</script>

<div class={cn('flex flex-col gap-3', klass)}>
	{#if closing}<p class={cn('text-[17px]', tone === 'inverse' ? 'text-paper/90' : 'text-ink')}>{closing}</p>{/if}
	<p class={cn('type-signature text-[58px]', tone === 'inverse' && 'text-rose!')}>
		{#if dash}<span class="font-display text-[0.6em] not-italic">— </span>{/if}{name}
	</p>
</div>
