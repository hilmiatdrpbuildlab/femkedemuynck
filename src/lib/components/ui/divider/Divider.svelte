<!-- Divider: rule (1px Bordeaux), ornament (Hemel diamond between hairlines), mark (§ centred), double (two hairlines 3px apart). -->
<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		variant = 'rule',
		mark,
		tone = 'voice',
		class: klass = ''
	}: {
		variant?: 'rule' | 'ornament' | 'mark' | 'double' | 'soft';
		mark?: string;
		tone?: 'voice' | 'inverse';
		class?: string;
	} = $props();

	const line = $derived(tone === 'inverse' ? 'bg-ivoire/50' : 'bg-line');
</script>

{#if variant === 'rule'}
	<hr class={cn('h-px border-0', line, klass)} />
{:else if variant === 'soft'}
	<hr class={cn('h-px border-0 bg-line-soft', klass)} />
{:else if variant === 'double'}
	<div role="separator" class={cn('h-[5px] border-y', tone === 'inverse' ? 'border-ivoire/50' : 'border-line', klass)}></div>
{:else}
	<div role="separator" class={cn('flex items-center gap-5', tone === 'inverse' ? 'text-ivoire' : 'text-bordeaux', klass)}>
		<span class={cn('h-px flex-1', variant === 'ornament' ? 'bg-hemel' : line)}></span>
		{#if variant === 'mark'}
			<span class="type-eyebrow">{mark ?? '§'}</span>
		{:else}
			<span class="size-2 rotate-45 bg-hemel" aria-hidden="true"></span>
		{/if}
		<span class={cn('h-px flex-1', variant === 'ornament' ? 'bg-hemel' : line)}></span>
	</div>
{/if}
