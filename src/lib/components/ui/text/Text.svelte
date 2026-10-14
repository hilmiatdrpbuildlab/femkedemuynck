<!--
	Text: wraps the type-* roles. `as` picks the tag, `role` picks the look,
	so heading level (SEO, a11y) and visual size stay independent.
	`html` accepts pre-sanitised inline HTML from utils/inline.ts only.
-->
<script lang="ts" module>
	export type TextRole =
		| 'h1'
		| 'h2'
		| 'h3'
		| 'epigraph'
		| 'lede'
		| 'body'
		| 'ui'
		| 'small'
		| 'eyebrow'
		| 'caption'
		| 'numeral'
		| 'signature';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';


	let {
		as = 'p',
		role = 'body',
		html,
		children,
		class: klass = '',
		...rest
	}: {
		as?: string;
		role?: TextRole;
		html?: string;
		children?: Snippet;
		class?: string;
		[key: string]: unknown;
	} = $props();

	const roles: Record<TextRole, string> = {
		h1: 'type-h1',
		h2: 'type-h2',
		h3: 'type-h3',
		epigraph: 'type-epigraph',
		lede: 'type-lede',
		body: 'text-body',
		ui: 'text-ui',
		small: 'text-small',
		eyebrow: 'type-eyebrow',
		caption: 'type-caption',
		numeral: 'type-numeral',
		signature: 'type-signature'
	};
</script>

<svelte:element this={as} class={cn(roles[role], klass)} {...rest}>
	{#if html !== undefined}{@html html}{:else}{@render children?.()}{/if}
</svelte:element>
