<!-- Paper disc with a Bordeaux triangle: sits centred on a poster. -->
<script lang="ts">
	import { cn } from '$lib/utils';
	let { size = 'md' }: { size?: 'sm' | 'md' } = $props();
</script>

<span
	aria-hidden="true"
	class={cn(
		'pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-paper/95 shadow-lift transition-transform duration-400 group-hover:scale-105',
		size === 'md' ? 'size-14' : 'size-9'
	)}
>
	<svg viewBox="0 0 24 24" class={size === 'md' ? 'ml-1 size-5' : 'ml-0.5 size-3.5'}><path d="M6 4l14 8-14 8z" fill="var(--color-bordeaux)" /></svg>
</span>
