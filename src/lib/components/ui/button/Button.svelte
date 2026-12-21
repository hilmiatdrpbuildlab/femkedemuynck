<!--
	Button: her sales-page .btn. Pill, DM Sans 600 caps at 0.22em, 18×32 padding.
	primary = Bordeaux fill + Paper text; hover = Bordeaux-deep, a 2px lift and a soft Bordeaux shadow, the → slides 4px.
	secondary = her .ghost (outline), inverse = her .light (Paper pill on Bordeaux). One primary per view.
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
		'group/btn inline-flex items-center justify-center gap-3 font-sans font-semibold uppercase text-center whitespace-nowrap ' +
		'tracking-[0.22em] transition-[background-color,color,transform,box-shadow] duration-300 ease-quiet cursor-pointer ' +
		'disabled:opacity-40 disabled:pointer-events-none';
	const lift = 'hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgb(110_30_42/0.6)]';
	const variants: Record<Variant, string> = {
		primary: cn('border border-bordeaux bg-bordeaux text-paper hover:bg-bordeaux-deep', lift),
		secondary: cn('border border-bordeaux text-bordeaux hover:bg-bordeaux hover:text-paper', lift),
		quiet: 'text-bordeaux border-b border-bordeaux hover:border-transparent pb-1 text-[0.6875rem]',
		inverse: cn('border border-paper bg-paper text-bordeaux hover:bg-ivoire hover:border-ivoire', lift)
	};
	const sizes = { sm: 'px-[22px] py-3 text-[0.6875rem]', md: 'px-8 py-[18px] text-xs', lg: 'px-10 py-5 text-xs' };
	const cls = $derived(cn(base, variants[variant], variant === 'quiet' ? '' : cn(sizes[size], 'rounded-full'), full && 'w-full', klass));
</script>

{#if href}
	<a {href} class={cls} {...rest as Record<string, unknown>}>{@render children()}{#if variant !== 'quiet'}<span aria-hidden="true" class="inline-block text-[15px] tracking-normal transition-transform duration-300 ease-quiet group-hover/btn:translate-x-1">→</span>{/if}</a>
{:else}
	<button {type} class={cls} aria-busy={loading} disabled={disabled || loading} {...rest}>
		{#if loading}<span class="size-1.5 rotate-45 animate-pulse bg-current" aria-hidden="true"></span>{/if}
		{@render children()}
	</button>
{/if}
