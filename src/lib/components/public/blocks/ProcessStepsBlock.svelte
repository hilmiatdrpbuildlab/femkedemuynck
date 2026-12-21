<!--
	ProcessSteps: numbered rounded cards cycling Ivoire → Paper → Hemel, each with a pill tag.
	The last card spans the full row with a 2px Bordeaux rim (her "Samen verder" / "Meeste impact").
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import Pill from '../creator/Pill.svelte';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const items = $derived(list<{ title: string; body: string; tag: string }>(props.items));
	const tones = ['bg-ivoire', 'bg-paper', 'bg-sky'];
</script>

<section id={str(props.anchor) || undefined} class="scroll-mt-20 py-section">
	<Container>
		<CreatorHeading badge={str(props.badge)} title={str(props.title)} intro={str(props.intro)} />
		<ol class="mt-[clamp(36px,4.5vw,52px)] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
			{#each items as s, i (i)}
				{@const last = i === items.length - 1 && items.length > 3}
				<li class={cn('rounded-[26px] border border-line-soft p-[clamp(22px,2.4vw,30px)]', last ? 'border-bordeaux bg-paper sm:col-span-full' : tones[i % 3])}>
					<div class="flex items-center justify-between gap-3">
						<span class="font-display text-[clamp(44px,4vw,60px)] leading-[0.85] font-light text-hemel italic">{String(i + 1).padStart(2, '0')}</span>
						{#if s.tag}<Pill tone={last ? 'bordeaux' : 'outline'}>{s.tag}</Pill>{/if}
					</div>
					<h3 class="mt-4 font-display text-[1.75rem] leading-tight text-bordeaux italic">{s.title}</h3>
					{#if s.body}<p class={cn('mt-2 text-sm leading-[1.7]', last && 'max-w-3xl')}>{s.body}</p>{/if}
				</li>
			{/each}
		</ol>
		{#if str(props.footTitle)}
			<div class="mt-10 flex flex-wrap items-baseline justify-between gap-4 border-t border-line-soft pt-6">
				<p class="font-display text-3xl text-bordeaux italic">{str(props.footTitle)}</p>
				{#if str(props.footBody)}<p class="max-w-xl text-sm leading-relaxed">{str(props.footBody)}</p>{/if}
			</div>
		{/if}
	</Container>
</section>
