<script lang="ts">
	import PostArticle from '$lib/components/public/PostArticle.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PostArticle post={data.post} ctx={data.ctx} more={data.more} />
