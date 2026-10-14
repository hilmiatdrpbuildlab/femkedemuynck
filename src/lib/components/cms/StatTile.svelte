<!-- StatTile: eyebrow label, italic Cormorant numeral, one small comparison line. Four tiles at most. -->
<script lang="ts">
	let { label, value, note, href }: { label: string; value: string; note?: string; href?: string } = $props();
</script>

<svelte:element this={href ? 'a' : 'div'} {href} class="group block border-t border-bordeaux pt-4">
	<p class="type-eyebrow text-bordeaux">{label}</p>
	<p class="mt-2 font-display text-[2.75rem] leading-none font-light text-bordeaux italic oldstyle">{value}</p>
	{#if note}<p class="mt-2 text-caption text-ink-soft">{note}</p>{/if}
</svelte:element>
