<script lang="ts">
	import PostList from '$lib/components/public/PostList.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PostList
	mark="§ Brieven"
	eyebrow="Eens per week"
	title="Soms een brief, soms een *stilte*."
	epigraph="Korte brieven over rust, ritme en werk dat duurzaam voelt. Lees mee onder een warme drank."
	seoTitle="Brieven · Femke De Muynck"
	items={data.items}
/>
