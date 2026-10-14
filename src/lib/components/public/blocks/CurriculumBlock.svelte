<!--
	CurriculumList: accordion rows, numeral I–VII, italic module title, "5 lessen" eyebrow on the right.
	Expanded lessons in DM Sans with hairlines. Module I open by default. Reads live course data.
-->
<script lang="ts">
	import { Accordion, Container, Section } from '$lib/components/ui';
	import { SectionHeader } from '$lib/components/editorial';
	import { plural, roman } from '$lib/utils';
	import { str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const items = $derived(ctx.curriculum.map((m, i) => ({ id: `m${m.position}`, open: i === 0, ...m })));
	const totalMinutes = $derived(ctx.curriculum.reduce((n, m) => n + m.lessons.reduce((s, l) => s + l.minutes, 0), 0));
</script>

<Section surface="paper" id="curriculum">
	<Container>
		<div class="grid gap-12 lg:grid-cols-12">
			<div class="lg:col-span-4">
				<SectionHeader mark={str(props.mark)} title={str(props.title)} epigraph={str(props.epigraph)} rule={false} class="lg:sticky lg:top-28" />
				<p class="type-eyebrow mt-8 text-ink-soft">
					{ctx.curriculum.length} modules · {ctx.lessonCount} video’s · ± {Math.round(totalMinutes / 60)} uur
				</p>
			</div>
			<div class="lg:col-span-8">
				<Accordion {items}>
					{#snippet summary(item)}
						{@const m = item as (typeof items)[number]}
						<div class="flex items-baseline gap-5 sm:gap-8">
							<span class="w-12 shrink-0 font-display text-3xl text-bordeaux italic sm:w-16 sm:text-4xl">{roman(m.position)}</span>
							<span class="flex-1 font-display text-[1.625rem] leading-tight text-bordeaux italic sm:text-[1.875rem]">{m.title}</span>
							<span class="type-eyebrow hidden shrink-0 text-ink-soft sm:inline">{plural(m.lessons.length, 'les', 'lessen')}</span>
						</div>
					{/snippet}
					{#snippet content(item)}
						{@const m = item as (typeof items)[number]}
						<div class="sm:pl-24">
							<p class="max-w-prose text-ink">{m.summary}</p>
							<ol class="mt-5 border-t border-line-soft">
								{#each m.lessons as lesson, li (li)}
									<li class="flex items-baseline gap-4 border-b border-line-soft py-3 text-ui">
										<span class="tabular w-6 text-ink-soft">{li + 1}.</span>
										<span class="flex-1">{lesson.title}</span>
										{#if lesson.isPreview}<span class="type-eyebrow bg-ivoire px-2 py-0.5 text-bordeaux">Gratis voorproef</span>{/if}
										<span class="tabular text-ink-soft">{lesson.minutes} min</span>
									</li>
								{/each}
							</ol>
						</div>
					{/snippet}
				</Accordion>
			</div>
		</div>
	</Container>
</Section>
