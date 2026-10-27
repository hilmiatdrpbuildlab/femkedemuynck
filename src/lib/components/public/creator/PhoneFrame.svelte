<!-- Phone mockup: Espresso frame, notch, poster inside, play button. A button when it plays. -->
<script lang="ts">
	import { cn } from '$lib/utils';
	import PlayButton from './PlayButton.svelte';

	let { poster, label, onplay, size = 'md', class: klass = '' }: { poster: string; label: string; onplay?: () => void; size?: 'sm' | 'md'; class?: string } = $props();
</script>

<button
	type="button"
	class={cn(
		'group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden bg-espresso shadow-lift disabled:cursor-default',
		size === 'md' ? 'rounded-[2.4rem] p-2.5' : 'rounded-[1.4rem] p-1.5',
		klass
	)}
	aria-label={label}
	onclick={onplay}
	disabled={!onplay}
>
	<span class={cn('relative block h-full w-full overflow-hidden bg-ivoire', size === 'md' ? 'rounded-[1.9rem]' : 'rounded-[1.05rem]')}>
		{#if poster}<img src={poster} alt="" loading="lazy" class="h-full w-full object-cover" />{/if}
		{#if size === 'md'}<span aria-hidden="true" class="absolute top-2.5 left-1/2 h-5 w-[30%] -translate-x-1/2 rounded-full bg-espresso"></span>{/if}
		{#if onplay}<PlayButton size={size === 'md' ? 'md' : 'sm'} />{/if}
	</span>
</button>
