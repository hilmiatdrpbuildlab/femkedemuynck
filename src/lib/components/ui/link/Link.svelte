<!-- Link: Bordeaux + 1px bottom border (brand rule: underline is web 1.0). Hover fades the border out. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils';

	let { href, children, class: klass = '', ...rest }: HTMLAnchorAttributes & { children: Snippet } = $props();
	const external = $derived(typeof href === 'string' && /^https?:/.test(href));
</script>

<a
	{href}
	class={cn('link-quiet', klass)}
	rel={external ? 'noopener' : undefined}
	target={external ? '_blank' : undefined}
	{...rest}>{@render children()}</a
>
