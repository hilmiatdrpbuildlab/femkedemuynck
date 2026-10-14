<!--
	StripedFrame: portrait in a Hemel-striped frame (brand §09 website hero).
	Without an image it shows the brand-book placeholder: diagonal Hemel stripes + "PORTRAIT · 4:5".
-->
<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		src,
		alt = '',
		label = 'Portret · 4:5',
		ratio = '4/5',
		class: klass = ''
	}: { src?: string | null; alt?: string; label?: string; ratio?: string; class?: string } = $props();
</script>

<figure class={cn('relative', klass)} style="aspect-ratio:{ratio}">
	{#if src}
		<div class="stripes-hemel absolute inset-0 translate-x-3 translate-y-3" aria-hidden="true"></div>
		<img {src} {alt} class="relative size-full border border-line object-cover" loading="eager" />
	{:else}
		<div class="stripes-hemel-diagonal relative flex size-full items-end justify-center border border-line-soft pb-6">
			<span class="type-eyebrow bg-ivoire px-2.5 py-1 text-bordeaux">{label}</span>
		</div>
	{/if}
</figure>
