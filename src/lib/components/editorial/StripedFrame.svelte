<!--
	StripedFrame: a portrait as on her sales page: the photo in a soft 30px-rounded frame, no border, no offset.
	Without an image it shows a placeholder in her Sky/Paper stripes + "PORTRET · 4:5".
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
		<img {src} {alt} class="relative size-full rounded-lg object-cover object-[50%_38%]" loading="eager" />
	{:else}
		<div class="stripes-sky relative flex size-full items-end justify-center overflow-hidden rounded-lg pb-6">
			<span class="type-eyebrow rounded-full bg-paper px-3.5 py-1.5 text-bordeaux">{label}</span>
		</div>
	{/if}
</figure>
