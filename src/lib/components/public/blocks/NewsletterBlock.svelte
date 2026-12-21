<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import { Heading } from '$lib/components/editorial';
	import NewsletterForm from '../NewsletterForm.svelte';
	import { inline } from '$lib/utils/inline';
	import { str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
</script>

<Section surface="paper" density="sm">
	<Container>
		<div class="mx-auto flex max-w-3xl flex-col items-center rounded-lg bg-ivoire px-6 py-[clamp(36px,5vw,64px)] text-center">
			{#if str(props.eyebrow)}<p class="type-eyebrow text-bordeaux">{str(props.eyebrow)}</p>{/if}
			{#if str(props.title)}<Heading text={str(props.title)} class="mt-4" />{/if}
			{#if str(props.body)}<p class="mt-4 max-w-prose text-ink-soft">{@html inline(str(props.body))}</p>{/if}
			<NewsletterForm class="mt-8 w-full justify-center" />
		</div>
	</Container>
</Section>
