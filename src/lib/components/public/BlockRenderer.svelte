<script lang="ts">
	import { blockComponents } from '$lib/blocks/registry';
	import type { BlockContext } from '$lib/blocks/context';
	import type { Block } from '$lib/types';
	import StickyBuyBar from './StickyBuyBar.svelte';
	import VideoLightbox from './creator/VideoLightbox.svelte';

	let { blocks, ctx }: { blocks: Block[]; ctx: BlockContext } = $props();
	const hasOffer = $derived(blocks.some((b) => b.type === 'offer'));
	const hasVideo = $derived(blocks.some((b) => ['video-showcase', 'video-library', 'hook-test'].includes(b.type)));
</script>

{#each blocks as block, index (block.id)}
	{@const C = blockComponents[block.type]}
	{#if C}
		<div data-block={block.type} data-block-id={block.id}>
			<C props={block.props} {ctx} id={block.id} {index} />
		</div>
	{/if}
{/each}

{#if hasVideo}<VideoLightbox />{/if}

{#if hasOffer && ctx.plans.length && !ctx.preview}
	<StickyBuyBar plans={ctx.plans} />
{/if}
