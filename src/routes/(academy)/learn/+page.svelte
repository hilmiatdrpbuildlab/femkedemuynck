<script lang="ts">
	import { Button, Container, Link, Section } from '$lib/components/ui';
	import AccessGate from '$lib/components/academy/AccessGate.svelte';
	import ProgressLine from '$lib/components/academy/ProgressLine.svelte';
	import { formatDuration, roman } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const firstName = $derived(data.user?.name.split(' ')[0] ?? '');
	const o = $derived(data.outline);
</script>

<svelte:head><title>Overzicht · {data.course.title}</title></svelte:head>

{#if !o}
	<AccessGate access={data.access} />
{:else}
	<Section density="sm" animate={false} class="pt-14 sm:pt-20">
		<Container>
			<p class="type-eyebrow text-bordeaux">— Welkom terug —</p>
			<h1 class="type-h1 mt-5">Dag {firstName}, begin waar je <span class="accent-roman">bent</span>.</h1>

			<div class="mt-14 grid gap-12 lg:grid-cols-12">
				<!-- ContinueCard: one card, not a grid of nudges -->
				{#if o.continueWith}
					<div class="border-t border-bordeaux pt-6 lg:col-span-7">
						<p class="type-eyebrow text-bordeaux">{o.finished ? 'Opnieuw bekijken' : 'Waar je gebleven was'}</p>
						<p class="mt-4 font-display text-xl text-ink-soft italic">Module {roman(o.continueWith.modulePosition)} · {o.continueWith.module}</p>
						<h2 class="type-h2 mt-2">{o.continueWith.title}</h2>
						{#if o.continueWith.positionS > 0 && !o.finished}
							<p class="tabular mt-3 text-ui text-ink-soft">
								Je stopte op {formatDuration(o.continueWith.positionS)} van {formatDuration(o.continueWith.durationS)}.
							</p>
						{/if}
						<div class="mt-8">
							<Button href="/learn/les/{o.continueWith.slug}">{o.continueWith.positionS > 0 && !o.finished ? 'Ga verder' : 'Begin deze les'}</Button>
						</div>
					</div>
				{/if}

				<aside class="flex flex-col gap-10 lg:col-span-4 lg:col-start-9">
					<div>
						<p class="type-eyebrow text-bordeaux">Je voortgang</p>
						<ProgressLine
							class="mt-5"
							done={o.done}
							total={o.total}
							label={o.finished ? 'Alle modules afgerond' : `Module ${o.currentModule} van ${o.modules.length} · ${o.done} van ${o.total} lessen`}
						/>
					</div>
					<!-- CommunityLink: a simple card linking out -->
					<div class="bg-ivoire p-6">
						<p class="type-eyebrow text-bordeaux">Community</p>
						<p class="mt-3 font-display text-xl text-bordeaux italic">Stel je vraag, deel je opdracht.</p>
						<p class="mt-2 text-ui text-espresso">De besloten community is de plek om samen te leren, in je eigen tempo.</p>
						<p class="mt-4"><Link href={data.course.communityUrl} class="type-eyebrow">Open de community</Link></p>
					</div>
				</aside>
			</div>
		</Container>
	</Section>

	<Section surface="paper" density="sm" animate={false} class="pt-0!">
		<Container>
			<p class="type-eyebrow border-b border-line pb-4 text-bordeaux">Alle modules</p>
			<ol class="mt-2">
				{#each o.modules as m (m.id)}
					{@const first = m.lessons.find((l) => l.state !== 'done') ?? m.lessons[0]}
					<li class="grid grid-cols-[3.5rem_1fr] gap-x-4 gap-y-3 border-b border-line-soft py-6 sm:grid-cols-[5rem_1fr_14rem] sm:items-center">
						<span class="font-display text-4xl text-bordeaux italic">{roman(m.position)}</span>
						<div>
							<a href="/learn/les/{first.slug}" class="font-display text-[1.625rem] leading-tight text-bordeaux italic hover:opacity-80">{m.title}</a>
							<p class="mt-1 max-w-prose text-ui text-ink-soft">{m.summary}</p>
						</div>
						<div class="col-start-2 sm:col-start-auto">
							<ProgressLine done={m.done} total={m.lessons.length} label={m.done === m.lessons.length ? 'Afgerond' : `${m.done} van ${m.lessons.length} lessen`} />
						</div>
					</li>
				{/each}
			</ol>
		</Container>
	</Section>
{/if}
