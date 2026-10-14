<!-- The CMS preview: the real public header, blocks and footer, fed with unsaved draft blocks. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import BlockRenderer from '$lib/components/public/BlockRenderer.svelte';
	import SiteFooter from '$lib/components/public/SiteFooter.svelte';
	import SiteHeader from '$lib/components/public/SiteHeader.svelte';
	import type { Block } from '$lib/types';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let blocks = $state<Block[]>([]);

	onMount(() => {
		const onMessage = (e: MessageEvent) => {
			if (e.origin === location.origin && e.data?.type === 'fdm-preview') blocks = e.data.blocks;
		};
		window.addEventListener('message', onMessage);
		window.parent?.postMessage({ type: 'fdm-preview-ready' }, location.origin);
		// Links don't navigate inside the preview.
		const block = (e: MouseEvent) => {
			if ((e.target as HTMLElement).closest('a')) e.preventDefault();
		};
		document.addEventListener('click', block, true);
		return () => {
			window.removeEventListener('message', onMessage);
			document.removeEventListener('click', block, true);
		};
	});
</script>

<svelte:head><title>Voorbeeld</title><meta name="robots" content="noindex" /></svelte:head>

<SiteHeader user={null} />
<main>
	{#if blocks.length}
		<BlockRenderer {blocks} ctx={data.ctx} />
	{:else}
		<p class="px-gutter py-section text-center font-display text-2xl text-ink-soft italic">Het voorbeeld verschijnt hier.</p>
	{/if}
</main>
<SiteFooter />
