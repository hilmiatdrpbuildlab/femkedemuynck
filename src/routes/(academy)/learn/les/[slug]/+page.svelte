<!-- CourseShell: outline on Ivoire at left (a drawer on mobile), lesson on Paper. -->
<script lang="ts">
	import { Button, Dialog, Icon, Link } from '$lib/components/ui';
	import AccessGate from '$lib/components/academy/AccessGate.svelte';
	import CompletionMoment from '$lib/components/academy/CompletionMoment.svelte';
	import LessonNotes from '$lib/components/academy/LessonNotes.svelte';
	import LessonOutline from '$lib/components/academy/LessonOutline.svelte';
	import LessonPlayer from '$lib/components/academy/LessonPlayer.svelte';
	import ProgressLine from '$lib/components/academy/ProgressLine.svelte';
	import ResourceList from '$lib/components/academy/ResourceList.svelte';
	import { invalidateAll } from '$app/navigation';
	import { roman } from '$lib/utils';
	import { paragraphs } from '$lib/utils/inline';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let outlineOpen = $state(false);
	let completedModule = $state<number | null>(null);
	let courseFinished = $state(false);
	let marking = $state(false);

	// Reset the completion moment only when navigating to another lesson (not on invalidation).
	// svelte-ignore state_referenced_locally
	let lastLessonId = data.locked ? null : data.lesson.id;
	$effect(() => {
		const id = data.locked ? null : data.lesson.id;
		if (id !== lastLessonId) {
			lastLessonId = id;
			completedModule = null;
		}
	});

	async function post(body: Record<string, unknown>) {
		const res = await fetch('/api/progress', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
		return res.ok ? ((await res.json()) as { moduleFinished: number | null; courseFinished: boolean }) : null;
	}
	function onprogress(positionS: number) {
		if (data.locked) return;
		post({ lessonId: data.lesson.id, positionS });
	}
	async function setDone(completed: boolean) {
		if (data.locked) return;
		marking = true;
		const r = await post({ lessonId: data.lesson.id, completed });
		marking = false;
		if (r?.moduleFinished && completed) {
			completedModule = r.moduleFinished;
			courseFinished = r.courseFinished;
		}
		await invalidateAll();
	}
</script>

<svelte:head><title>{data.locked ? 'Les' : data.lesson.title} · The Paid Creator Academy</title></svelte:head>

{#if data.locked}
	<AccessGate access={data.access} />
{:else}
	<div class="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-[22rem_1fr]">
		<aside class="hidden border-r border-line-soft bg-ivoire lg:block">
			<div class="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto px-6 py-8">
				<ProgressLine done={data.outline.done} total={data.outline.total} label="{data.outline.done} van {data.outline.total} lessen" class="mb-8" />
				<LessonOutline modules={data.outline.modules} activeSlug={data.lesson.slug} />
			</div>
		</aside>

		<article class="px-gutter py-10 lg:px-14 lg:py-14">
			<div class="mx-auto max-w-4xl">
				<div class="flex items-center justify-between gap-4">
					<p class="type-eyebrow text-bordeaux">
						Module {roman(data.module.position)} · {data.module.title} · les {data.lesson.position} van {data.module.lessonCount}
					</p>
					<button type="button" class="type-eyebrow flex cursor-pointer items-center gap-2 text-bordeaux lg:hidden" onclick={() => (outlineOpen = true)}>
						<Icon name="layers" size={16} />Overzicht
					</button>
				</div>
				<h1 class="type-h2 mt-4">{data.lesson.title}</h1>

				<div class="mt-8">
					{#key data.lesson.id}
						<LessonPlayer
							lessonId={data.lesson.id}
							title={data.lesson.title}
							durationS={data.lesson.durationS}
							startAt={data.progress.positionS}
							captions={data.lesson.captions}
							{onprogress}
							onended={() => !data.progress.completed && setDone(true)}
						/>
					{/key}
				</div>

				<div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-line-soft pb-8">
					{#if data.progress.completed}
						<p class="flex items-center gap-3 font-display text-xl text-bordeaux italic">
							<span class="not-italic" aria-hidden="true">◆</span> Afgerond.
							<button type="button" class="type-eyebrow cursor-pointer border-b border-transparent text-ink-soft not-italic hover:border-current" onclick={() => setDone(false)}>
								Markeer als niet afgerond
							</button>
						</p>
					{:else}
						<Button variant="secondary" onclick={() => setDone(true)} loading={marking}>Markeer als afgerond</Button>
					{/if}
					{#if data.next}
						<Button href="/learn/les/{data.next.slug}" variant={data.progress.completed ? 'primary' : 'quiet'}>Volgende les</Button>
					{/if}
				</div>

				{#if completedModule}
					<div class="mt-10"><CompletionMoment position={completedModule} finished={courseFinished} /></div>
				{/if}

				<div class="mt-12 grid gap-12 lg:grid-cols-[1fr_20rem]">
					<div class="max-w-prose space-y-4">
						<p class="type-eyebrow text-bordeaux">Over deze les</p>
						{#each paragraphs(data.lesson.body) as p, i (i)}<p class={i === 0 ? 'type-lede' : ''}>{@html p}</p>{/each}
					</div>
					<div class="flex flex-col gap-10">
						<ResourceList resources={data.resources} />
						{#if !data.resources.length}
							<p class="text-ui text-ink-soft">Geen werkbladen bij deze les.</p>
						{/if}
					</div>
				</div>

				<div class="mt-14">
					{#key data.lesson.id}
						<LessonNotes lessonId={data.lesson.id} initial={data.note.body} updatedAt={data.note.updatedAt} />
					{/key}
				</div>

				<nav class="mt-14 flex justify-between gap-6 border-t border-line pt-6" aria-label="Lessen">
					{#if data.prev}<Link href="/learn/les/{data.prev.slug}" class="type-eyebrow">Vorige · {data.prev.title}</Link>{:else}<span></span>{/if}
					{#if data.next}<Link href="/learn/les/{data.next.slug}" class="type-eyebrow text-right">Volgende · {data.next.title}</Link>{/if}
				</nav>
			</div>
		</article>
	</div>

	<Dialog bind:open={outlineOpen} title="Cursusoverzicht" variant="drawer" side="left" class="bg-ivoire!">
		<ProgressLine done={data.outline.done} total={data.outline.total} label="{data.outline.done} van {data.outline.total} lessen" class="mb-8" />
		<LessonOutline modules={data.outline.modules} activeSlug={data.lesson.slug} onnavigate={() => (outlineOpen = false)} />
	</Dialog>
{/if}
