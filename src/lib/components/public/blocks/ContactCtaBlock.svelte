<!--
	ContactCta: the closing panel. Bordeaux, a huge italic title, the e-mail as a big pill,
	an optional button (to the contact form) and outlined pills to her platforms.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import Pill from '../creator/Pill.svelte';
	import Sparkle from '../creator/Sparkle.svelte';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const links = $derived(list<{ label: string; href: string }>(props.links).filter((l) => l.label && l.href));
	const external = (href: string) => /^https?:/.test(href);
</script>

<section id={str(props.anchor) || undefined} class="relative scroll-mt-24 overflow-hidden bg-bordeaux py-section-sm text-center text-paper">
	<Sparkle size={34} outline class="absolute top-[14%] left-[10%]" />
	<Sparkle size={22} outline delay={1.2} class="absolute right-[12%] bottom-[18%]" />
	<Container>
		{#if str(props.badge)}<Pill tone="hemel">{str(props.badge)}</Pill>{/if}
		<h2 class="mx-auto mt-5 max-w-4xl font-display text-[clamp(2.8rem,1.6rem+5vw,5.5rem)] leading-[1] font-light text-paper italic">{str(props.title)}</h2>
		{#if str(props.body)}<p class="mx-auto mt-5 max-w-xl text-[0.9375rem] leading-relaxed text-paper/90">{str(props.body)}</p>{/if}
		<div class="mt-9 flex flex-wrap justify-center gap-3">
			{#if str(props.email)}
				<a
					href="mailto:{str(props.email)}"
					class="inline-flex min-h-14 items-center rounded-full bg-paper px-8 font-display text-2xl text-bordeaux italic transition-colors duration-400 hover:bg-ivoire">{str(props.email)}</a
				>
			{/if}
			{#if str(props.primaryLabel)}
				<a
					href={str(props.primaryHref) || '/contact'}
					class="inline-flex min-h-14 items-center rounded-full border border-paper px-7 text-[0.6875rem] tracking-[0.2em] text-paper uppercase transition-colors duration-400 hover:bg-paper hover:text-bordeaux">{str(props.primaryLabel)}</a
				>
			{/if}
		</div>
		{#if links.length}
			<ul class="mt-8 flex flex-wrap justify-center gap-2">
				{#each links as l, i (i)}
					<li>
						<a
							href={l.href}
							target={external(l.href) ? '_blank' : undefined}
							rel={external(l.href) ? 'noopener' : undefined}
							class="inline-flex min-h-10 items-center rounded-full border border-hemel px-4.5 text-[0.6875rem] tracking-[0.2em] text-hemel uppercase transition-colors duration-400 hover:bg-hemel hover:text-espresso">{l.label} ↗</a
						>
					</li>
				{/each}
			</ul>
		{/if}
	</Container>
</section>
