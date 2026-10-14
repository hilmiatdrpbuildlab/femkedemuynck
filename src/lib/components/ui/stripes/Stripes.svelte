<!-- Stripes: brand patterns IV (Hemel) and V (Bordeaux), plus Ivoire. 1:3 ratio. For resting areas and image frames. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	let {
		tone = 'hemel',
		as = 'div',
		children,
		class: klass = '',
		...rest
	}: {
		tone?: 'hemel' | 'hemel-diagonal' | 'ivoire' | 'bordeaux';
		as?: string;
		children?: Snippet;
		class?: string;
		[key: string]: unknown;
	} = $props();

	const tones = {
		hemel: 'stripes-hemel',
		'hemel-diagonal': 'stripes-hemel-diagonal',
		ivoire: 'stripes-ivoire',
		bordeaux: 'stripes-bordeaux'
	};
</script>

<svelte:element this={as} class={cn(tones[tone], klass)} {...rest}>{@render children?.()}</svelte:element>
