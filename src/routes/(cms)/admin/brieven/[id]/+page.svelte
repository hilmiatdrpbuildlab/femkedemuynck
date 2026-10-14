<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import BlockEditor from '$lib/components/cms/BlockEditor.svelte';
	import ConfirmDialog from '$lib/components/cms/ConfirmDialog.svelte';
	import PreviewPane from '$lib/components/cms/PreviewPane.svelte';
	import { Button, Field, Input, Link, Select, StatusBadge, Textarea, toast } from '$lib/components/ui';
	import type { Block } from '$lib/types';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	// svelte-ignore state_referenced_locally
	let body = $state<Block[]>(structuredClone(data.post.body));
	// svelte-ignore state_referenced_locally
	let title = $state(data.post.title);
	let busy = $state(false);
	let deleteOpen = $state(false);

	// The preview shows the masthead too, so the letter reads as it will on the site.
	const previewBlocks = $derived<Block[]>([
		{ id: 'masthead', type: 'section-header', props: { mark: data.post.kind === 'brief' ? 'Brief' : 'Gids', eyebrow: '', title: title || 'Zonder titel', epigraph: '', surface: 'paper' } },
		...body
	]);
	const liveHref = $derived(`/${data.post.kind === 'brief' ? 'brieven' : 'gidsen'}/${data.post.slug}`);

	onMount(() => {
		if (page.url.searchParams.get('bewaard')) toast('Brief aangemaakt.');
	});
</script>

<svelte:head><title>{title || 'Nieuwe brief'} · Beheer</title></svelte:head>

<form
	method="POST"
	action="?/save"
	use:enhance={() => {
		busy = true;
		return async ({ result, update }) => {
			busy = false;
			if (result.type === 'success' || result.type === 'failure') toast(String(result.data?.message ?? ''), result.type === 'failure' ? 'error' : 'info');
			await update({ reset: false });
		};
	}}
>
	<input type="hidden" name="body" value={JSON.stringify(body)} />

	<div class="sticky top-0 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line-soft bg-paper/95 px-4 py-3 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
		<div class="flex items-center gap-3">
			<a href="/admin/brieven" class="type-eyebrow text-ink-soft hover:text-bordeaux">Brieven</a>
			<span class="text-ink-soft">/</span>
			<span class="font-display text-xl text-bordeaux italic">{data.isNew ? 'Nieuwe brief' : 'Bewerken'}</span>
			{#if !data.isNew}<StatusBadge status={data.post.status} />{/if}
		</div>
		<div class="flex items-center gap-3">
			{#if data.post.status === 'published'}<Link href={liveHref} target="_blank" class="type-eyebrow">Bekijk live</Link>{/if}
			<Button type="submit" variant="secondary" size="sm" name="intent" value="draft" loading={busy}>Bewaar</Button>
			{#if data.post.status !== 'published'}
				<Button type="submit" size="sm" name="intent" value="publish" loading={busy}>Publiceer</Button>
			{/if}
		</div>
	</div>

	<div class="grid gap-8 xl:grid-cols-[minmax(0,34rem)_1fr]">
		<div class="flex flex-col gap-6">
			<Field label="Titel" for="title" hint="Zet één woord tussen *sterretjes* voor het romeinse accent.">
				<Input id="title" name="title" bind:value={title} class="h-11 font-display text-xl italic" />
			</Field>
			<div class="grid gap-4 sm:grid-cols-3">
				<Field label="Soort" for="kind">
					<Select id="kind" name="kind" value={data.post.kind} options={[{ value: 'brief', label: 'Brief' }, { value: 'gids', label: 'Gids' }]} class="[&_select]:h-10 [&_select]:text-ui" />
				</Field>
				<Field label="Leestijd (min)" for="readingMinutes">
					<Input id="readingMinutes" name="readingMinutes" type="number" min="1" value={String(data.post.readingMinutes)} class="h-10 text-ui" />
				</Field>
				<Field label="Status" for="status">
					<Select
						id="status"
						name="status"
						value={data.post.status}
						options={[{ value: 'draft', label: 'Concept' }, { value: 'published', label: 'Gepubliceerd' }, { value: 'archived', label: 'Gearchiveerd' }]}
						class="[&_select]:h-10 [&_select]:text-ui"
					/>
				</Field>
			</div>
			<Field label="Adres" for="slug" hint="Leeg laten: we maken het uit de titel.">
				<Input id="slug" name="slug" value={data.post.slug} class="h-10 text-ui" />
			</Field>
			<Field label="Korte inleiding" for="excerpt" hint="Verschijnt op de kaarten en in zoekmachines.">
				<Textarea id="excerpt" name="excerpt" rows={2} value={data.post.excerpt} class="text-ui" />
			</Field>
			<Field label="Coverbeeld" for="coverMediaId" optional>
				<Select
					id="coverMediaId"
					name="coverMediaId"
					value={data.post.coverMediaId ?? ''}
					options={[{ value: '', label: 'Geen (Hemel-strepen)' }, ...data.media.map((m) => ({ value: m.id, label: m.filename }))]}
					class="[&_select]:h-10 [&_select]:text-ui"
				/>
			</Field>
			<section>
				<h2 class="type-eyebrow mb-3 text-bordeaux">Inhoud</h2>
				<BlockEditor bind:blocks={body} media={data.media} allowedGroups={['Editoriaal']} />
			</section>
			{#if !data.isNew}
				<div class="border-t border-line-soft pt-4">
					<button type="button" class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux" onclick={() => (deleteOpen = true)}>Verwijder deze brief</button>
				</div>
			{/if}
		</div>
		<div class="hidden xl:block">
			<div class="sticky top-20 h-[calc(100dvh-7rem)]"><PreviewPane blocks={previewBlocks} /></div>
		</div>
	</div>
</form>

<ConfirmDialog bind:open={deleteOpen} title="Brief verwijderen" message="Je verwijdert deze brief definitief. Dit kan je niet ongedaan maken." action="?/delete" confirmLabel="Verwijder" />
