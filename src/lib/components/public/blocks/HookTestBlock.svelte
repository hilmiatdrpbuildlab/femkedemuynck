<!-- HookTest: one video, several openings. Text left, a row of small phone frames right. -->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { inline, paragraphs } from '$lib/utils/inline';
	import CreatorHeading from '../creator/CreatorHeading.svelte';
	import PhoneFrame from '../creator/PhoneFrame.svelte';
	import { play } from '../creator/lightbox.svelte';
	import { imageUrl, list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const hooks = $derived(list<{ videoUrl: string; poster: string }>(props.items).map((h) => ({ ...h, posterUrl: imageUrl(ctx, h.poster) })));
</script>

<section class="border-t border-bordeaux py-section-sm">
	<Container class="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
		<div>
			<CreatorHeading layout="stack" badge={str(props.badge)} title={str(props.title)} />
			<div class="mt-6 space-y-4 text-[0.9375rem] leading-relaxed">
				{#each paragraphs(str(props.body)) as p, i (i)}<p>{@html p}</p>{/each}
			</div>
			{#if str(props.example)}<p class="mt-6 font-display text-xl text-bordeaux italic">{@html inline(str(props.example))}</p>{/if}
		</div>
		<ol class="grid grid-cols-3 gap-3 sm:grid-cols-5">
			{#each hooks as h, i (i)}
				<li class="text-center">
					<PhoneFrame
						size="sm"
						poster={h.posterUrl}
						label="Speel hook {i + 1} af"
						onplay={h.videoUrl ? () => play({ title: `Hook ${i + 1}`, videoUrl: h.videoUrl, poster: h.posterUrl }) : undefined}
					/>
					<p class="mt-3 text-[0.625rem] tracking-[0.2em] text-ink-soft uppercase">Hook {i + 1}</p>
				</li>
			{/each}
		</ol>
	</Container>
</section>
