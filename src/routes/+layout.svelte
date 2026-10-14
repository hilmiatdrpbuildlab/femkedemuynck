<script lang="ts">
	import './layout.css';
	import { Toaster } from '$lib/components/ui';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

{@render children()}
<Toaster />
