<!--
	AboutPolaroids: two overlapping polaroids on a Hemel disc (left), a handwritten greeting,
	a spaced-caps title, her story and pill tags in the four brand tones (right).
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import { paragraphs } from '$lib/utils/inline';
	import { imageUrl, list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const one = $derived(imageUrl(ctx, props.imageOne));
	const two = $derived(imageUrl(ctx, props.imageTwo));
	const tags = $derived(list<string>(props.tags));
	const tagTones = ['bg-bordeaux text-paper', 'bg-ivoire text-bordeaux', 'bg-hemel text-espresso', 'border border-bordeaux text-bordeaux'];
</script>

<section id={str(props.anchor) || undefined} class="scroll-mt-24 overflow-hidden py-section-sm">
	<Container class="grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
		<div class="relative mx-auto h-[26rem] w-full max-w-md sm:h-[30rem]">
			<span aria-hidden="true" class="absolute bottom-0 left-[12%] size-[70%] rounded-full bg-hemel/45"></span>
			{#if one}
				<figure class="absolute top-0 left-0 w-[52%] -rotate-[5deg] bg-paper p-2.5 pb-1 shadow-lift">
					<img src={one} alt="" loading="lazy" class="aspect-[3/4] w-full object-cover" />
					<figcaption class="py-1.5 text-center font-script text-2xl text-bordeaux">{str(props.captionOne)}</figcaption>
				</figure>
			{/if}
			{#if two}
				<figure class="absolute right-0 bottom-0 w-[56%] rotate-[4deg] bg-paper p-2.5 pb-1 shadow-lift">
					<img src={two} alt="" loading="lazy" class="aspect-[3/4] w-full object-cover" />
					<figcaption class="py-1.5 text-center font-display text-2xl text-bordeaux italic">{str(props.captionTwo)}</figcaption>
				</figure>
			{/if}
		</div>
		<div>
			{#if str(props.greeting)}<p class="font-script text-[clamp(2.8rem,2rem+3vw,4.25rem)] leading-none text-bordeaux">{str(props.greeting)}</p>{/if}
			<h2 class="mt-3 font-sans text-sm font-medium tracking-[0.24em] text-espresso not-italic uppercase">{str(props.title)}</h2>
			<div class="mt-6 space-y-4 text-[0.9375rem] leading-[1.75]">
				{#each paragraphs(str(props.body)) as p, i (i)}<p>{@html p}</p>{/each}
			</div>
			{#if tags.length}
				<ul class="mt-7 flex flex-wrap gap-2">
					{#each tags as t, i (i)}
						<li class={cn('rounded-full px-4 py-2 font-display text-lg leading-none italic', tagTones[i % 4])}>{t}</li>
					{/each}
				</ul>
			{/if}
		</div>
	</Container>
</section>
