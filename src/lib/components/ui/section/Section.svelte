<!--
	Section: applies py-section and an optional surface.
	Rhythm down a page: Paper → Hemel → Paper → Bordeaux (once) → Ivoire → Paper.
	Fades in once (600ms, 12px rise) as it enters the viewport; never with reduced motion.
-->
<script lang="ts" module>
	export type Surface = 'paper' | 'hemel' | 'ivoire' | 'bordeaux' | 'wash';
	export const surfaces: Record<Surface, string> = {
		paper: 'bg-paper text-ink',
		hemel: 'bg-hemel text-espresso',
		ivoire: 'bg-ivoire text-espresso',
		bordeaux: 'bg-bordeaux text-ivoire',
		wash: 'bg-wash text-ink'
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';
	import { reveal } from '$lib/design/motion';

	let {
		surface = 'paper',
		density = 'default',
		id,
		as = 'section',
		animate = true,
		children,
		class: klass = '',
		...rest
	}: {
		surface?: Surface;
		density?: 'default' | 'sm' | 'none';
		id?: string;
		as?: string;
		animate?: boolean;
		children: Snippet;
		class?: string;
		[key: string]: unknown;
	} = $props();

	const pad = { default: 'py-section', sm: 'py-section-sm', none: '' };
</script>

<svelte:element
	this={as}
	{id}
	class={cn(surfaces[surface], pad[density], 'scroll-mt-24', klass)}
	data-surface={surface}
	{...rest}
>
	<div class={animate ? 'reveal' : ''} use:reveal={animate}>
		{@render children()}
	</div>
</svelte:element>
