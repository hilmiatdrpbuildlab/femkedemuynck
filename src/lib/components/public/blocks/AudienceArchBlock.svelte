<!--
	AudienceArch: who's watching. Copy left; right, a tone-on-tone Bordeaux arch with a
	handwritten label and four outlined trait cards. A Bordeaux/Hemel band opens the section.
-->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { paragraphs } from '$lib/utils/inline';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const traits = $derived(list<{ title: string; label: string }>(props.traits));
</script>

<div aria-hidden="true" class="stripes-band h-4.5"></div>
<section class="border-b border-bordeaux py-section-sm">
	<Container class="grid items-center gap-12 lg:grid-cols-2">
		<div>
			<CreatorHeading layout="stack" badge={str(props.badge)} tone="hemel" title={str(props.title)} />
			<div class="mt-6 space-y-4 text-[0.9375rem] leading-[1.75]">
				{#each paragraphs(str(props.body)) as p, i (i)}<p>{@html p}</p>{/each}
			</div>
			{#if str(props.quote)}<p class="mt-6 font-display text-2xl leading-snug text-bordeaux italic">{str(props.quote)}</p>{/if}
			{#if str(props.note)}<p class="mt-6 text-[0.6875rem] tracking-[0.2em] text-ink-soft uppercase">{str(props.note)}</p>{/if}
		</div>
		<div class="stripes-bordeaux-soft rounded-t-[999px] rounded-b-md px-5 pt-20 pb-10 sm:px-12">
			{#if str(props.archLabel)}<p class="text-center font-script text-4xl text-hemel">{str(props.archLabel)}</p>{/if}
			<ul class="mt-6 grid gap-3 sm:grid-cols-2">
				{#each traits as t, i (i)}
					<li class="rounded-sm border border-paper/40 bg-bordeaux/70 px-4 py-4">
						<p class="font-display text-[1.75rem] leading-tight text-paper italic">{t.title}</p>
						{#if t.label}<p class="mt-1 text-[0.625rem] tracking-[0.18em] text-hemel uppercase">{t.label}</p>{/if}
					</li>
				{/each}
			</ul>
		</div>
	</Container>
</section>
