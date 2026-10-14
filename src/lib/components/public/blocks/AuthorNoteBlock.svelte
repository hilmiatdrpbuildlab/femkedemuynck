<!-- AuthorNote: photo, three short paragraphs, Allura signature as the page's one script moment. -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { Prose, SectionHeader, Signature, StripedFrame } from '$lib/components/editorial';
	import { str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const media = $derived(ctx.media[str(props.portraitMediaId)]);
</script>

<Section {surface}>
	<Container>
		<div class="grid items-start gap-14 lg:grid-cols-12">
			<div class="lg:col-span-5">
				<StripedFrame src={media?.url} alt={media?.alt ?? 'Femke De Muynck'} class="w-[min(100%,26rem)]" />
			</div>
			<div class="lg:col-span-6 lg:col-start-7">
				<SectionHeader mark={str(props.mark)} title={str(props.title)} />
				<Prose text={str(props.body)} dropCap class="mt-8" />
				{#if str(props.signature)}<Signature name={str(props.signature)} class="mt-10" />{/if}
			</div>
		</div>
	</Container>
</Section>
