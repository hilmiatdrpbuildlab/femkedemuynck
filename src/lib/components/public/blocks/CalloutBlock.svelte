<script lang="ts">
	import { Container, Link } from '$lib/components/ui';
	import { Heading } from '$lib/components/editorial';
	import { inline } from '$lib/utils/inline';
	import { str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
</script>

<div class="py-10">
	<Container>
		<aside class="mx-auto max-w-3xl border-l border-bordeaux bg-ivoire px-8 py-8 sm:px-12">
			{#if str(props.eyebrow)}<p class="type-eyebrow text-bordeaux">{str(props.eyebrow)}</p>{/if}
			{#if str(props.title)}<Heading text={str(props.title)} as="h3" role="h3" class="mt-3 italic" />{/if}
			{#if str(props.body)}<p class="mt-3 max-w-prose text-espresso">{@html inline(str(props.body))}</p>{/if}
			{#if str(props.linkLabel)}
				<p class="mt-5"><Link href={str(props.linkHref) || '#'} class="type-eyebrow">{str(props.linkLabel)}</Link></p>
			{/if}
		</aside>
	</Container>
</div>
