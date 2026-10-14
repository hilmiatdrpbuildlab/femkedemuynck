<script lang="ts">
	import CmsPage from '$lib/components/public/CmsPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<CmsPage page={data.page} ctx={data.ctx} jsonLd={data.jsonLd} />
