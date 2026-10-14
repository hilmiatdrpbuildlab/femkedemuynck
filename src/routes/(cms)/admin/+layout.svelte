<script lang="ts">
	import AdminShell from '$lib/components/cms/AdminShell.svelte';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<svelte:head><meta name="robots" content="noindex, nofollow" /></svelte:head>

<AdminShell user={data.user} counts={data.counts}>
	{@render children()}
</AdminShell>
