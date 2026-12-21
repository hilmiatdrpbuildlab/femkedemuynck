<!--
	FeatureCards: numbered cards (radius 26, as her result cards) cycling Bordeaux → Sky → Ivoire.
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
		{ card: 'bg-bordeaux text-paper', num: 'text-rose', title: 'text-paper' },
		{ card: 'bg-sky text-espresso', num: 'text-bordeaux', title: 'text-bordeaux' },
		{ card: 'bg-ivoire text-espresso', num: 'text-bordeaux', title: 'text-bordeaux' }
	];
</script>

<section class="py-section">
	<Container>
		<header class="text-center">
			{#if str(props.eyebrow)}<p class="type-eyebrow text-bordeaux">{str(props.eyebrow)}</p>{/if}
			<h2 class="mx-auto mt-4 max-w-4xl font-display text-h2 leading-[1.02] font-normal text-bordeaux italic">
				{@html inline(str(props.title), { heading: true })}
			</h2>
		</header>
		<ul class="mt-[clamp(36px,4.5vw,52px)] grid gap-[18px] md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
			{#each items as item, i (i)}
				{@const t = tones[i % 3]}
				<li>
					<svelte:element
						this={item.href ? 'a' : 'div'}
						href={item.href || undefined}
						class={cn('flex h-full flex-col rounded-[26px] p-[clamp(22px,2.4vw,30px)] transition-transform duration-[350ms] ease-quiet', t.card, item.href && 'hover:-translate-y-1')}
					>
						<span class={cn('font-display text-[clamp(44px,4vw,60px)] leading-[0.85] font-light italic', t.num)}>{String(i + 1).padStart(2, '0')}</span>
						<h3 class={cn('mt-2.5 font-display text-[2rem] leading-[1.1] font-normal italic', t.title)}>{item.title}</h3>
						{#if item.body}<p class="mt-3 text-sm leading-[1.7]">{@html inline(item.body)}</p>{/if}
						{#if item.href && item.linkLabel}
							<span class="mt-auto pt-6 text-[0.6875rem] font-semibold tracking-[0.2em] uppercase">{item.linkLabel} →</span>
						{/if}
					</svelte:element>
				</li>
			{/each}
		</ul>
	</Container>
</section>
