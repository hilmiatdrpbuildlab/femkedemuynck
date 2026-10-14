<script lang="ts">
	import Invoice from '$lib/components/academy/Invoice.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Invoice invoice={data.invoice} />
