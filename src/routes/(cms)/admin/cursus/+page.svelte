<!-- CourseBuilder: modules → lessons tree. Drag a lesson by its handle (also into another module), rename inline, lesson details in a drawer. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { SubmitFunction } from '$app/forms';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import { Button, Checkbox, Dialog, Field, Icon, Input, Select, Textarea, toast } from '$lib/components/ui';
	import { roman } from '$lib/utils';
	import { uploadFile } from '$lib/components/cms/upload';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const drawerOpen = $derived(!!data.lesson);
	let editing = $state<string | null>(null);
	let drag = $state<{ lessonId: string; from: string } | null>(null);
	let over = $state<{ moduleId: string; index: number } | null>(null);
	let reorderForm: HTMLFormElement | undefined = $state();
	let reorderModule = $state('');
	let reorderIds = $state('');

	let resourceFiles = $state<FileList | undefined>();
	let resourceMediaId = $state('');
	let uploading = $state(false);

	/** Upload the file straight to the private bucket first, then attach it to the lesson. */
	const addResource: SubmitFunction = async ({ formData, cancel }) => {
		const file = resourceFiles?.[0];
		if (file) {
			uploading = true;
			try {
				const m = await uploadFile(file, { bucket: 'private' });
				formData.set('mediaId', m.id);
				if (!String(formData.get('label') ?? '').trim()) formData.set('label', file.name.replace(/.[^.]+$/, ''));
			} catch (e) {
				uploading = false;
				toast((e as Error).message, 'error');
				cancel();
				return;
			}
		}
		return async (opts) => {
			uploading = false;
			resourceFiles = undefined;
			resourceMediaId = '';
			await afterSubmit(opts);
		};
	};

	const totalLessons = $derived(data.modules.reduce((n, m) => n + m.lessons.length, 0));
	const totalMinutes = $derived(data.modules.reduce((n, m) => n + m.lessons.reduce((s, l) => s + l.minutes, 0), 0));

	type AfterSubmit = Exclude<Awaited<ReturnType<SubmitFunction>>, void>;
	const quiet: SubmitFunction = () => (opts) => afterSubmit(opts);
	const afterSubmit: AfterSubmit = async ({ result, update }) => {
		if (result.type === 'success' || result.type === 'failure') {
			const d = result.data as { message?: string; openLesson?: string; closeLesson?: boolean } | undefined;
			if (d?.message) toast(d.message, result.type === 'failure' ? 'error' : 'info');
			await update({ reset: false });
			if (d?.openLesson) openLesson(d.openLesson);
			if (d?.closeLesson) closeLesson();
			editing = null;
		} else await update();
	};

	function openLesson(id: string) {
		const u = new URL(page.url.href);
		u.searchParams.set('les', id);
		goto(u, { reset: false });
	}
	function closeLesson() {
		const u = new URL(page.url.href);
		u.searchParams.delete('les');
		goto(u, { reset: false });
	}

	function drop(moduleId: string, index: number) {
		if (!drag) return;
		const target = data.modules.find((m) => m.id === moduleId)!;
		const ids = target.lessons.map((l) => l.id).filter((id) => id !== drag!.lessonId);
		ids.splice(Math.min(index, ids.length), 0, drag.lessonId);
		reorderModule = moduleId;
		reorderIds = ids.join(',');
		drag = over = null;
		queueMicrotask(() => reorderForm?.requestSubmit());
	}
</script>

<svelte:head><title>Cursusbouwer · Beheer</title></svelte:head>

<PageHeader eyebrow="Academy" title={data.course.title} description="{data.modules.length} modules · {totalLessons} lessen · ± {Math.round(totalMinutes / 60)} uur video. Wijzigingen zijn meteen zichtbaar op de verkooppagina en in de leeromgeving.">
	{#snippet actions()}
		<form method="POST" action="?/addModule" use:enhance={quiet}><Button type="submit" variant="secondary" size="sm">Module toevoegen</Button></form>
	{/snippet}
</PageHeader>

<form method="POST" action="?/reorderLessons" use:enhance={quiet} bind:this={reorderForm} class="hidden">
	<input name="moduleId" value={reorderModule} />
	<input name="ids" value={reorderIds} />
</form>

<ol class="mt-6 flex flex-col gap-5">
	{#each data.modules as m, mi (m.id)}
		<li class="border border-line-soft">
			<div class="flex flex-wrap items-start gap-4 bg-ivoire px-4 py-3">
				<span class="font-display text-3xl leading-none text-bordeaux italic">{roman(m.position)}</span>
				{#if editing === m.id}
					<form method="POST" action="?/updateModule" use:enhance={quiet} class="flex min-w-0 flex-1 flex-col gap-2">
						<input type="hidden" name="id" value={m.id} />
						<Input name="title" value={m.title} class="h-10 font-display text-lg italic" aria-label="Titel module" />
						<Textarea name="summary" rows={2} value={m.summary} class="text-ui" aria-label="Samenvatting" />
						<div class="flex gap-3">
							<Button type="submit" size="sm" variant="secondary">Bewaar</Button>
							<Button variant="quiet" onclick={() => (editing = null)}>Annuleren</Button>
						</div>
					</form>
				{:else}
					<button type="button" class="min-w-0 flex-1 cursor-text text-left" onclick={() => (editing = m.id)} title="Klik om te hernoemen">
						<span class="block font-display text-xl text-bordeaux italic">{m.title}</span>
						<span class="block text-ui text-ink-soft">{m.summary || 'Nog geen samenvatting.'}</span>
					</button>
				{/if}
				<div class="flex items-center gap-2 text-caption">
					<form method="POST" action="?/moveModule" use:enhance={quiet} class="flex gap-1">
						<input type="hidden" name="id" value={m.id} />
						<button name="dir" value="up" class="cursor-pointer px-1 text-bordeaux disabled:opacity-30" disabled={mi === 0} aria-label="Module omhoog">▲</button>
						<button name="dir" value="down" class="cursor-pointer px-1 text-bordeaux disabled:opacity-30" disabled={mi === data.modules.length - 1} aria-label="Module omlaag">▼</button>
					</form>
					{#if !m.lessons.length}
						<form method="POST" action="?/deleteModule" use:enhance={quiet}>
							<input type="hidden" name="id" value={m.id} />
							<button class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux">Wis</button>
						</form>
					{/if}
				</div>
			</div>

			<ol
				class="min-h-12"
				ondragover={(e) => {
					e.preventDefault();
					if (!m.lessons.length) over = { moduleId: m.id, index: 0 };
				}}
				ondrop={(e) => {
					e.preventDefault();
					if (!m.lessons.length) drop(m.id, 0);
				}}
			>
				{#each m.lessons as l, li (l.id)}
					<li
						class="flex items-center gap-3 border-t border-line-soft px-3 py-2 transition-colors duration-400 hover:bg-wash {over?.moduleId === m.id && over.index === li && drag ? 'border-t-2 border-t-bordeaux' : ''} {data.lesson?.id === l.id ? 'bg-wash' : ''}"
						ondragover={(e) => {
							e.preventDefault();
							over = { moduleId: m.id, index: li };
						}}
						ondrop={(e) => {
							e.preventDefault();
							drop(m.id, li);
						}}
					>
						<span
							draggable="true"
							role="button"
							tabindex="-1"
							aria-label="Versleep les"
							class="cursor-grab p-1 text-ink-soft hover:text-bordeaux"
							ondragstart={(e) => {
								drag = { lessonId: l.id, from: m.id };
								e.dataTransfer?.setData('text/plain', l.id);
							}}
							ondragend={() => (drag = over = null)}><Icon name="grip" size={16} /></span
						>
						<span class="tabular w-8 text-caption text-ink-soft">{m.position}.{li + 1}</span>
						<button type="button" class="flex-1 cursor-pointer text-left hover:text-bordeaux" onclick={() => openLesson(l.id)}>{l.title}</button>
						{#if l.isPreview}<span class="type-eyebrow bg-ivoire px-1.5 text-bordeaux">voorproef</span>{/if}
						<span class="tabular hidden w-24 text-right text-caption text-ink-soft sm:inline">{l.resources ? `${l.resources} bestand${l.resources > 1 ? 'en' : ''}` : ''}</span>
						<span class="tabular hidden w-24 text-right text-caption text-ink-soft md:inline">{l.students} klaar</span>
						<span class="tabular w-12 text-right text-caption">{l.minutes}′</span>
					</li>
				{/each}
				{#if !m.lessons.length}
					<li class="border-t border-line-soft px-4 py-3 font-display text-ink-soft italic {over?.moduleId === m.id && drag ? 'bg-wash' : ''}">Nog geen lessen. Begin met de eerste, of sleep er een hierheen.</li>
				{/if}
			</ol>
			<form method="POST" action="?/addLesson" use:enhance={quiet} class="border-t border-line-soft px-4 py-2">
				<input type="hidden" name="moduleId" value={m.id} />
				<button class="type-eyebrow cursor-pointer text-bordeaux hover:opacity-80">+ Les toevoegen</button>
			</form>
		</li>
	{/each}
</ol>

<Dialog open={drawerOpen} title={data.lesson?.title ?? 'Les'} variant="drawer" onclose={closeLesson}>
	{#if data.lesson}
		{#key data.lesson.id}
			<form method="POST" action="?/updateLesson" use:enhance={quiet} class="flex flex-col gap-5">
				<input type="hidden" name="id" value={data.lesson.id} />
				<Field label="Titel" for="l-title"><Input id="l-title" name="title" value={data.lesson.title} class="h-10 text-ui" /></Field>
				<Field label="Adres" for="l-slug" hint="/learn/les/{data.lesson.slug}"><Input id="l-slug" name="slug" value={data.lesson.slug} class="h-10 text-ui" /></Field>
				<div class="grid grid-cols-2 gap-4">
					<Field label="Video-ID (Stream)" for="l-video" hint="In productie: de Cloudflare Stream-ID.">
						<Input id="l-video" name="videoRef" value={data.lesson.videoRef} class="h-10 font-mono text-ui" />
					</Field>
					<Field label="Duur (minuten)" for="l-min"><Input id="l-min" name="minutes" type="number" min="1" value={String(data.lesson.minutes)} class="h-10 text-ui" /></Field>
				</div>
				<Checkbox name="isPreview" checked={data.lesson.isPreview}>Gratis voorproef (ook zichtbaar zonder inschrijving)</Checkbox>
				<Field label="Over deze les" for="l-body" hint="*italic* en [link](/pad). Lege regel = nieuwe alinea.">
					<Textarea id="l-body" name="body" rows={6} value={data.lesson.body} class="text-ui" />
				</Field>
				<div class="flex justify-between gap-3">
					<Button type="submit" size="sm">Bewaar les</Button>
					<Button type="submit" variant="quiet" formaction="?/deleteLesson">Verwijder les</Button>
				</div>
			</form>

			<section class="mt-10 border-t border-line pt-6">
				<h3 class="type-eyebrow text-bordeaux">Werkbladen</h3>
				<ul class="mt-3">
					{#each data.lesson.resources as r (r.id)}
						<li class="flex items-center gap-3 border-b border-line-soft py-2">
							<span class="type-eyebrow w-12 text-ink-soft">{r.fileType}</span>
							<span class="flex-1">{r.label}{#if r.filename}<span class="block text-caption text-ink-soft">{r.filename}</span>{:else}<span class="block text-caption text-ink-soft">nog geen bestand</span>{/if}</span>
							<form method="POST" action="?/removeResource" use:enhance={quiet}>
								<input type="hidden" name="id" value={r.id} />
								<button class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux">Wis</button>
							</form>
						</li>
					{:else}
						<li class="py-2 text-ink-soft">Nog geen werkbladen.</li>
					{/each}
				</ul>
				<form method="POST" action="?/addResource" use:enhance={addResource} class="mt-4 flex flex-col gap-3">
					<input type="hidden" name="lessonId" value={data.lesson.id} />
					<input type="hidden" name="mediaId" value={resourceMediaId} />
					<Field label="Naam" for="r-label"><Input id="r-label" name="label" class="h-10 text-ui" placeholder="Bijv. Pitch-templates" /></Field>
					<Field label="Bestand" for="r-file" hint="pdf, docx of xlsx · gaat naar de private bucket">
						<input id="r-file" type="file" accept=".pdf,.docx,.xlsx" bind:files={resourceFiles} class="text-ui file:mr-4 file:cursor-pointer file:border file:border-bordeaux file:bg-paper file:px-4 file:py-2 file:text-bordeaux" />
					</Field>
					<div><Button type="submit" variant="secondary" size="sm" loading={uploading}>Voeg toe</Button></div>
				</form>
				<p class="mt-2 text-caption text-ink-soft">Studenten downloaden via een kortlevende, ondertekende link. Het bestand is nooit publiek.</p>
			</section>
		{/key}
	{/if}
</Dialog>
