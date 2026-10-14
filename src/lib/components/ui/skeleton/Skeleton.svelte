<!-- Skeleton: a static Ivoire block. No shimmer. -->
<script lang="ts">
	import { cn } from '$lib/utils';
	let { class: klass = '' }: { class?: string } = $props();
</script>

<div class={cn('bg-ivoire', klass)} aria-hidden="true"></div>
