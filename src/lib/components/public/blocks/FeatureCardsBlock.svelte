<!--
	FeatureCards: numbered rounded cards cycling Bordeaux → Hemel → Ivoire.
	With a link, the whole card is the link and lifts 4px on hover.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const items = $derived(list<{ title: string; body: string; href: string; linkLabel: string }>(props.items));
	const tones = [
		{ card: 'bg-bordeaux text-paper', num: 'text-hemel', title: 'text-paper' },
		{ card: 'bg-hemel text-espresso', num: 'text-bordeaux', title: 'text-bordeaux' },
		{ card: 'bg-ivoire text-espresso', num: 'text-bordeaux', title: 'text-bordeaux' }
	];
</script>

<section class="py-section-sm">
	<Container>
		<header class="text-center">
			{#if str(props.eyebrow)}<p class="type-eyebrow text-ink-soft">{str(props.eyebrow)}</p>{/if}
			<h2 class="mx-auto mt-3 max-w-4xl font-display text-[clamp(2.6rem,1.6rem+4vw,4.25rem)] leading-[1.02] font-light text-bordeaux italic">
				{@html inline(str(props.title), { heading: true })}
			</h2>
		</header>
		<ul class="mt-12 grid gap-3.5 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
			{#each items as item, i (i)}
				{@const t = tones[i % 3]}
				<li>
					<svelte:element
						this={item.href ? 'a' : 'div'}
						href={item.href || undefined}
						class={cn('flex h-full flex-col rounded-md px-6.5 py-7.5 transition-transform duration-400', t.card, item.href && 'hover:-translate-y-1')}
					>
						<span class={cn('text-[0.6875rem] tracking-[0.2em]', t.num)}>{String(i + 1).padStart(2, '0')}</span>
						<h3 class={cn('mt-2.5 font-display text-[2rem] leading-[1.1] font-normal italic', t.title)}>{item.title}</h3>
						{#if item.body}<p class="mt-3 text-sm leading-[1.7]">{@html inline(item.body)}</p>{/if}
						{#if item.href && item.linkLabel}
							<span class="mt-auto pt-6 text-[0.6875rem] tracking-[0.2em] uppercase">{item.linkLabel} →</span>
						{/if}
					</svelte:element>
				</li>
			{/each}
		</ul>
	</Container>
</section>
