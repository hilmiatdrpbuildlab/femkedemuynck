<script lang="ts">
	import type { BlockContext } from '$lib/blocks/context';
	import type { Block, Seo as SeoData } from '$lib/types';
	import BlockRenderer from './BlockRenderer.svelte';
	import Seo from './Seo.svelte';

	let {
		page,
		ctx,
		jsonLd
	}: {
		page: { title: string; seo: SeoData; blocks: Block[] };
		ctx: BlockContext;
		jsonLd?: Record<string, unknown>;
	} = $props();
</script>

<Seo title={page.seo.title || page.title} description={page.seo.description} {jsonLd} />
<BlockRenderer blocks={page.blocks} {ctx} />
