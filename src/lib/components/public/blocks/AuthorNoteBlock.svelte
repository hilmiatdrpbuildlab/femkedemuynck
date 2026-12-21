<!--
	AuthorNote after her "Over mij": a Sky split, copy left (eyebrow, big H2 with the script accent, 17px text,
	Allura signature), the portrait full-bleed on the right. On mobile the photo comes first.
-->
<script lang="ts">
	import { Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { Prose, SectionHeader, Signature } from '$lib/components/editorial';
	import { str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const raw = $derived(str(props.surface) || 'sky');
	const surface = $derived((raw === 'paper' || raw === 'hemel' ? 'sky' : raw) as Surface);
	const media = $derived(ctx.media[str(props.portraitMediaId)]);
</script>

<Section {surface} density="none" inner="grid min-[901px]:grid-cols-2">
	<div
		class="flex min-w-0 flex-col justify-center gap-5 px-5 py-12 min-[901px]:py-section min-[901px]:pr-[clamp(24px,5vw,80px)] min-[901px]:pl-[max(20px,calc((100vw-var(--container-page))/2+20px))]"
	>
		<SectionHeader eyebrow={str(props.mark)} title={str(props.title)} />
		<Prose text={str(props.body)} class="text-[17px]" />
		{#if str(props.signature)}<Signature name={str(props.signature)} class="mt-2" />{/if}
	</div>
	<div class="relative order-first min-h-[min(52svh,420px)] overflow-hidden min-[901px]:order-none min-[901px]:min-h-[clamp(560px,58vw,840px)]">
		{#if media}
			<img src={media.url} alt={media.alt ?? 'Femke De Muynck'} class="absolute inset-0 size-full object-cover object-[50%_30%]" loading="lazy" />
		{:else}
			<div class="stripes-sky absolute inset-0" aria-hidden="true"></div>
		{/if}
	</div>
</Section>
