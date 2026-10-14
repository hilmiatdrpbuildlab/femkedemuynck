<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { SectionHeader } from '$lib/components/editorial';
	import { str, type BlockProps } from './types';

	let { props, index }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
</script>

<Section {surface} density="sm" class={index === 0 ? 'pt-20 sm:pt-28' : ''}>
	<Container>
		<SectionHeader
			mark={str(props.mark)}
			eyebrow={str(props.eyebrow)}
			title={str(props.title)}
			epigraph={str(props.epigraph)}
			as={index === 0 ? 'h1' : 'h2'}
			tone={surface === 'bordeaux' ? 'inverse' : 'voice'}
		/>
	</Container>
</Section>
