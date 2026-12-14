<!--
	Curriculum after her "Wat erin zit": a centered head-block and the modules as sticky stacked cards (radius 32):
	a huge Hemel italic numeral, the lesson count in caps, the italic title, the module promise in serif and the
	lessons in two ✦ columns over a hairline. Cards alternate Paper / Cream. Reads live course data.
-->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import { SectionHeader } from '$lib/components/editorial';
	import { cn, pad, plural } from '$lib/utils';
	import { str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const totalMinutes = $derived(ctx.curriculum.reduce((n, m) => n + m.lessons.reduce((s, l) => s + l.minutes, 0), 0));
</script>

<Section surface="paper" id="curriculum">
	<Container>
		<SectionHeader eyebrow={str(props.mark)} title={str(props.title)} epigraph={str(props.epigraph)} align="center" />
		<div class="mt-6 flex flex-wrap justify-center gap-2.5">
			{#each [`${ctx.curriculum.length} modules`, `${ctx.lessonCount} video’s`, `± ${Math.round(totalMinutes / 60)} uur`] as fact (fact)}
				<span class="rounded-full bg-ivoire px-[18px] py-2.5 text-[11px] font-medium tracking-[0.18em] text-bordeaux uppercase">{fact}</span>
			{/each}
		</div>

		<ol class="mt-[clamp(36px,4.5vw,52px)] flex flex-col gap-[22px]">
			{#each ctx.curriculum as m, i (m.position)}
				<li
					class={cn(
						'grid gap-[clamp(22px,4vw,56px)] rounded-xl border border-line-soft p-[clamp(24px,3.4vw,44px)] shadow-[0_-18px_40px_-30px_rgb(31_22_18/0.35)] md:sticky md:grid-cols-[.85fr_1.15fr]',
						i % 2 ? 'bg-cream' : 'bg-paper'
					)}
					style="top: calc(88px + {i} * 12px)"
				>
					<div class="flex min-w-0 flex-col gap-2.5">
						<span class="font-display text-[clamp(64px,7vw,104px)] leading-[0.85] font-light text-hemel italic" aria-hidden="true">{pad(m.position)}</span>
						<p class="text-[11px] tracking-[0.22em] text-bordeaux uppercase">Module {m.position} · {plural(m.lessons.length, 'les', 'lessen')}</p>
						<h3 class="font-display text-[clamp(30px,3.2vw,44px)] leading-[1.02] text-bordeaux italic">{m.title}</h3>
					</div>
					<div class="flex min-w-0 flex-col justify-center gap-3.5">
						{#if m.summary}<p class="font-display text-[clamp(20px,1.8vw,23px)] leading-[1.32] text-espresso">{m.summary}</p>{/if}
						<ul class="list-sparkle grid gap-x-[22px] gap-y-2 border-t border-line-soft pt-3.5 sm:grid-cols-2">
							{#each m.lessons as lesson, li (li)}
								<li class="text-sm leading-[1.45] text-ink-soft">
									{lesson.title}
									{#if lesson.isPreview}<span class="ml-1 rounded-full bg-rose px-2 py-0.5 text-[9px] font-semibold tracking-[0.2em] text-bordeaux uppercase">Gratis</span>{/if}
								</li>
							{/each}
						</ul>
					</div>
				</li>
			{/each}
		</ol>
	</Container>
</Section>
