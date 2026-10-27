<!-- CourseHero: promise + one action. Italic H1 on Paper, portrait in a Hemel-striped frame. No video autoplay. -->
<script lang="ts">
	import { Button, Container, Stamp } from '$lib/components/ui';
	import { Heading, StripedFrame } from '$lib/components/editorial';
	import { inline } from '$lib/utils/inline';
	import { str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const media = $derived(ctx.media[str(props.portraitMediaId)]);
	const proof = $derived(str(props.proof).match(/^(\S+)\s+(.*)$/));
</script>

<section class="border-b border-line-soft bg-paper pt-14 pb-section-sm sm:pt-20" data-surface="paper">
	<Container>
		<div class="grid items-center gap-14 lg:grid-cols-12">
			<div class="lg:col-span-7">
				<p class="type-eyebrow flex items-center gap-3 text-bordeaux">
					<span class="h-px w-8 bg-current" aria-hidden="true"></span>{str(props.eyebrow)}
				</p>
				<Heading text={str(props.title)} as="h1" role="h1" class="mt-7 max-w-[14ch]" />
				{#if str(props.epigraph)}
					<p class="type-epigraph mt-8 max-w-[32rem] text-ink">{@html inline(str(props.epigraph))}</p>
				{/if}
				<div class="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
					{#if str(props.primaryLabel)}
						<Button href={str(props.primaryHref) || '#curriculum'}>{str(props.primaryLabel)}</Button>
					{/if}
					{#if str(props.note)}<p class="type-eyebrow text-ink-soft">{str(props.note)}</p>{/if}
				</div>
				{#if proof}
					<p class="mt-14 flex items-baseline gap-4 border-t border-line pt-6">
						<span class="type-numeral text-[3.5rem]!">{proof[1]}</span>
						<span class="type-eyebrow text-bordeaux">{proof[2]}</span>
					</p>
				{/if}
			</div>
			<div class="relative lg:col-span-5">
				<StripedFrame src={media?.url} alt={media?.alt} label="Portret · 4:5" class="mx-auto w-[min(100%,24rem)]" />
				<Stamp
					class="absolute -bottom-8 -left-2 bg-paper sm:left-4"
					size={124}
					script={false}
					monogram="PCA"
					ring={`LEVENSLANGE TOEGANG · ${ctx.lessonCount || 35} LESSEN · `}
					label="Levenslange toegang"
				/>
			</div>
		</div>
	</Container>
</section>
