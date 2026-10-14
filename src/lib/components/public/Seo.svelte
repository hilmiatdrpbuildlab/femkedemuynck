<!-- SEO: title, description, canonical, Open Graph and JSON-LD (Course, Person, Organization). -->
<script lang="ts">
	import { page } from '$app/state';
	import { plainText } from '$lib/utils/inline';

	let {
		title,
		description = '',
		type = 'website',
		jsonLd,
		noindex = false
	}: { title: string; description?: string; type?: string; jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>; noindex?: boolean } = $props();

	const SITE = 'https://femkedemuynck.com';
	const canonical = $derived(SITE + page.url.pathname);
	const cleanTitle = $derived(plainText(title));
	// JSON-LD is data, not script: escape "<" so it can't close the tag.
	const ld = $derived(jsonLd ? JSON.stringify(jsonLd).replace(/</g, '\\u003c') : '');
</script>

<svelte:head>
	<title>{cleanTitle}</title>
	{#if description}<meta name="description" content={description} />{/if}
	<link rel="canonical" href={canonical} />
	<meta property="og:title" content={cleanTitle} />
	{#if description}<meta property="og:description" content={description} />{/if}
	<meta property="og:type" content={type} />
	<meta property="og:url" content={canonical} />
	<meta property="og:locale" content="nl_BE" />
	<meta property="og:site_name" content="Femke De Muynck" />
	{#if noindex}<meta name="robots" content="noindex" />{/if}
	{#if ld}{@html `<script type="application/ld+json">${ld}</script>`}{/if}
</svelte:head>
