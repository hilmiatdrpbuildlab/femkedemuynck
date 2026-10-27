<!--
	Button: pill shape (Femke’s 2026 direction), DM Sans 500 caps at 0.2em, 48px tall.
	primary = Bordeaux fill + Ivoire text; hover = Bordeaux-deep over 400ms.
	No icon arrows, no scale, no shadow. One primary per view.
	Copy is stored in sentence case; caps come from CSS.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils';

	type Variant = 'primary' | 'secondary' | 'quiet' | 'inverse';
	type Props = HTMLButtonAttributes & {
		variant?: Variant;
		size?: 'sm' | 'md' | 'lg';
		href?: string;
		loading?: boolean;
		full?: boolean;
		children: Snippet;
	};

	let {
		variant = 'primary',
		size = 'md',
		href,
		loading = false,
		full = false,
		children,
		class: klass = '',
		type = 'button',
		disabled,
		...rest
	}: Props = $props();

	const base =
		'inline-flex items-center justify-center gap-3 font-sans font-medium uppercase text-center ' +
		'tracking-[0.2em] transition-colors duration-400 ease-quiet cursor-pointer ' +
		'disabled:opacity-40 disabled:pointer-events-none';
	const variants: Record<Variant, string> = {
		primary: 'bg-bordeaux text-ivoire hover:bg-bordeaux-deep',
		secondary: 'border border-bordeaux text-bordeaux hover:bg-bordeaux hover:text-ivoire',
		quiet: 'text-bordeaux border-b border-bordeaux hover:border-transparent pb-1 text-[0.6875rem]',
		inverse: 'border border-ivoire text-ivoire hover:bg-ivoire hover:text-bordeaux'
	};
	const sizes = { sm: 'h-9 px-5 text-[0.6875rem]', md: 'h-12 px-8 text-xs', lg: 'h-14 px-10 text-xs' };
	const cls = $derived(cn(base, variants[variant], variant === 'quiet' ? '' : cn(sizes[size], 'rounded-full'), full && 'w-full', klass));
</script>

{#if href}
	<a {href} class={cls} {...rest as Record<string, unknown>}>{@render children()}</a>
{:else}
	<button {type} class={cls} aria-busy={loading} disabled={disabled || loading} {...rest}>
		{#if loading}<span class="size-1.5 rotate-45 animate-pulse bg-current" aria-hidden="true"></span>{/if}
		{@render children()}
	</button>
{/if}
