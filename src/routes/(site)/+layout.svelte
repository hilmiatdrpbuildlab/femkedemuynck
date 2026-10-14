<script lang="ts">
	import SiteHeader from '$lib/components/public/SiteHeader.svelte';
	import SiteFooter from '$lib/components/public/SiteFooter.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<SiteHeader user={data.user} />
<main id="inhoud">
	{@render children()}
</main>
<SiteFooter />
