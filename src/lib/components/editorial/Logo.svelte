<!--
	Logo system (brand §02): primary (stacked), long lockup (horizontal), monogram.
	Rendered from the master PNGs, cropped to their content box. The logo stays flat:
	no shadows, outlines or effects, and only on the five brand colours.
-->
<script lang="ts" module>
	// Crop boxes in source pixels: [x, y, width, height] of a 1618×842 artboard.
	const SRC = { w: 1618, h: 842 };
	const variants = {
		primary: { src: '/brand/fdm-logo-primary-web.png', box: [200, 205, 1215, 500], min: 80 },
		long: { src: '/brand/fdm-logo-long-web.png', box: [10, 292, 1600, 280], min: 64 },
		mono: { src: '/brand/fdm-logo-mono-web.png', box: [380, 188, 890, 465], min: 32 }
	} as const;
	export type LogoVariant = keyof typeof variants;
</script>

<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		variant = 'long',
		width,
		class: klass = ''
	}: { variant?: LogoVariant; width: number; class?: string } = $props();

	const v = $derived(variants[variant]);
	const [x, y, w, h] = $derived(v.box);
	const safeWidth = $derived(Math.max(width, v.min));
</script>

<span
	class={cn('relative block overflow-hidden', klass)}
	style="width:{safeWidth}px; aspect-ratio:{w}/{h}"
	role="img"
	aria-label="Femke De Muynck"
>
	<img
		src={v.src}
		alt=""
		aria-hidden="true"
		class="absolute max-w-none"
		style="width:{(SRC.w / w) * 100}%; left:{(-x / w) * 100}%; top:{(-y / h) * 100}%"
		decoding="async"
	/>
</span>
