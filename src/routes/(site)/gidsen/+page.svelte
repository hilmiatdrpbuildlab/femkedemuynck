<script lang="ts">
	import PostList from '$lib/components/public/PostList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PostList
	mark="§ Gidsen"
	eyebrow="E-books & werkbladen"
	title="Kleine boeken voor een *trager* begin."
	epigraph="Gratis gidsen en werkbladen. Je ontvangt ze samen met de wekelijkse brief."
	seoTitle="Gidsen & e-books · Femke De Muynck"
	items={data.items}
	placeholderTone="bordeaux"
/>
