<!--
	Section: applies py-section and an optional surface.
	Rhythm down a page, as on her sales page: Paper → Sky → Paper → Bordeaux → Ivoire → Paper.
	Fades in once (1s, 30px rise) as it enters the viewport; never with reduced motion.
-->
<script lang="ts" module>
	export type Surface = 'paper' | 'sky' | 'hemel' | 'ivoire' | 'bordeaux' | 'wash';
	export const surfaces: Record<Surface, string> = {
		paper: 'bg-paper text-ink',
		sky: 'bg-sky text-espresso',
		hemel: 'bg-sky text-espresso', /* her page uses the softer Sky for full sections */
		ivoire: 'bg-ivoire text-espresso',
		bordeaux: 'bg-bordeaux text-paper',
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
		inner = '',
		...rest
	}: {
		surface?: Surface;
		density?: 'default' | 'sm' | 'none';
		id?: string;
		as?: string;
		animate?: boolean;
		children: Snippet;
		class?: string;
		/** classes for the inner (reveal) wrapper, e.g. a grid that spans the section */
		inner?: string;
		[key: string]: unknown;
	} = $props();

	const pad = { default: 'py-section', sm: 'py-section-sm', none: '' };
</script>

<svelte:element
	this={as}
	{id}
	class={cn(surfaces[surface], pad[density], 'scroll-mt-20', klass)}
	data-surface={surface}
	{...rest}
>
	<div class={cn(animate && 'reveal', inner)} use:reveal={animate}>
		{@render children()}
	</div>
</svelte:element>
