<script lang="ts">
	import { enhance } from '$app/forms';
	import { beforeNavigate } from '$app/navigation';
	import type { SubmitFunction } from '$app/forms';
	import BlockEditor from '$lib/components/cms/BlockEditor.svelte';
	import ConfirmDialog from '$lib/components/cms/ConfirmDialog.svelte';
	import PreviewPane from '$lib/components/cms/PreviewPane.svelte';
	import RevisionHistory from '$lib/components/cms/RevisionHistory.svelte';
	import { Button, Dialog, Field, Input, Link, StatusBadge, Textarea, toast } from '$lib/components/ui';
	import type { Block } from '$lib/types';
	import { formatDate } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// svelte-ignore state_referenced_locally
	let blocks = $state<Block[]>(structuredClone(data.page.draft));
	// svelte-ignore state_referenced_locally
	let title = $state(data.page.title);
	// svelte-ignore state_referenced_locally
	let slug = $state(data.page.slug);
	// svelte-ignore state_referenced_locally
	let seoTitle = $state(data.page.seo.title);
	// svelte-ignore state_referenced_locally
	let seoDescription = $state(data.page.seo.description);
	let scheduledAt = $state('');
	let busy = $state<string | null>(null);
	let scheduleOpen = $state(false);
	let historyOpen = $state(false);
	let deleteOpen = $state(false);
	let previewOpen = $state(true);
	// svelte-ignore state_referenced_locally
	let issues = $state(data.issues);

	const saved = $derived(JSON.stringify({ b: data.page.draft, t: data.page.title, s: data.page.slug, st: data.page.seo.title, sd: data.page.seo.description }));
	const dirty = $derived(JSON.stringify({ b: blocks, t: title, s: slug, st: seoTitle, sd: seoDescription }) !== saved);
	const liveHref = $derived(data.page.slug === '' ? '/' : `/${data.page.slug}`);

	beforeNavigate((nav) => {
		if (dirty && !busy && nav.type !== 'form' && !confirm('Je hebt niet-bewaarde wijzigingen. Toch weggaan?')) nav.cancel();
	});

	const submit: SubmitFunction = ({ action }) => {
		busy = action.search.replace('?/', '');
		return async ({ result, update }) => {
			busy = null;
			if (result.type === 'success' || result.type === 'failure') {
				const d = result.data as { message?: string; issues?: typeof issues; restored?: boolean } | undefined;
				if (d?.message) toast(d.message, result.type === 'failure' ? 'error' : 'info');
				if (d?.issues) issues = d.issues;
				else if (result.type === 'success') issues = [];
				await update({ reset: false, invalidateAll: true });
				if (result.type === 'success') {
					// re-sync with what the server stored (sanitised), so "niet bewaard" clears
					blocks = structuredClone(data.page.draft);
					title = data.page.title;
					slug = data.page.slug;
					seoTitle = data.page.seo.title;
					seoDescription = data.page.seo.description;
				}
				scheduleOpen = historyOpen = false;
			} else {
				await update();
			}
		};
	};
</script>

<svelte:head><title>{title || 'Pagina'} · Beheer</title></svelte:head>
<svelte:window onbeforeunload={(e) => dirty && e.preventDefault()} />

<form method="POST" action="?/save" use:enhance={submit} id="page-form">
	<input type="hidden" name="blocks" value={JSON.stringify(blocks)} />
	<input type="hidden" name="scheduledAt" value={scheduledAt} />

	<!-- action bar -->
	<div class="sticky top-0 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line-soft bg-paper/95 px-4 py-3 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
		<div class="flex min-w-0 items-center gap-3">
			<a href="/admin/paginas" class="type-eyebrow text-ink-soft hover:text-bordeaux">Pagina’s</a>
			<span class="text-ink-soft">/</span>
			<span class="truncate font-display text-xl text-bordeaux italic">{title}</span>
			<StatusBadge status={data.page.status} />
			{#if dirty}<span class="type-eyebrow text-bordeaux">◈ niet bewaard</span>{:else if data.page.unpublishedChanges}<span class="type-eyebrow text-ink-soft">◈ concept wijkt af van live</span>{/if}
		</div>
		<div class="flex flex-wrap items-center gap-3">
			<button type="button" class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux" onclick={() => (historyOpen = true)}>Geschiedenis</button>
			<button type="button" class="type-eyebrow hidden cursor-pointer text-ink-soft hover:text-bordeaux xl:inline" onclick={() => (previewOpen = !previewOpen)}>{previewOpen ? 'Verberg voorbeeld' : 'Toon voorbeeld'}</button>
			{#if data.page.status === 'published'}<Link href={liveHref} target="_blank" class="type-eyebrow">Bekijk live</Link>{/if}
			<Button type="submit" variant="secondary" size="sm" loading={busy === 'save'}>Bewaar concept</Button>
			<Button type="button" variant="secondary" size="sm" onclick={() => (scheduleOpen = true)}>Plan</Button>
			<Button type="submit" size="sm" formaction="?/publish" loading={busy === 'publish'}>Publiceer</Button>
		</div>
	</div>

	<div class="grid gap-8 {previewOpen ? 'xl:grid-cols-[minmax(0,34rem)_1fr]' : ''}">
		<div class="flex min-w-0 flex-col gap-8">
			<section class="flex flex-col gap-4">
				<Field label="Titel" for="title">
					<Input id="title" name="title" bind:value={title} class="h-11 font-display text-xl italic" />
				</Field>
				<Field label="Adres" for="slug" hint={data.page.system ? 'Dit is een systeempagina: het adres ligt vast.' : 'Kleine letters en koppeltekens.'}>
					<div class="flex items-center gap-2">
						<span class="text-ink-soft">femkedemuynck.com/</span>
						<Input id="slug" name="slug" bind:value={slug} disabled={data.page.system} class="h-10 text-ui" />
					</div>
				</Field>
				{#if data.page.scheduledAt}
					<p class="bg-hemel px-3 py-2 text-ui text-espresso">◈ Gepland voor {formatDate(data.page.scheduledAt, 'time')}</p>
				{/if}
			</section>

			<section>
				<h2 class="type-eyebrow mb-3 text-bordeaux">Blokken</h2>
				<BlockEditor bind:blocks media={data.media} {issues} />
			</section>

			<details class="border-t border-line-soft pt-4">
				<summary class="type-eyebrow cursor-pointer text-bordeaux">Zoekmachines (SEO)</summary>
				<div class="mt-4 flex flex-col gap-4">
					<Field label="SEO-titel" for="seoTitle" hint="{seoTitle.length}/60 tekens">
						<Input id="seoTitle" name="seoTitle" bind:value={seoTitle} class="h-10 text-ui" />
					</Field>
					<Field label="Omschrijving" for="seoDescription" hint="{seoDescription.length}/160 tekens">
						<Textarea id="seoDescription" name="seoDescription" rows={3} bind:value={seoDescription} class="text-ui" />
					</Field>
					<div class="border border-line-soft p-4">
						<p class="text-caption text-ink-soft">femkedemuynck.com › {slug}</p>
						<p class="text-lg text-bordeaux">{seoTitle || title}</p>
						<p class="line-clamp-2 text-ui text-ink-soft">{seoDescription || 'Nog geen omschrijving.'}</p>
					</div>
				</div>
			</details>

			{#if !data.page.system || data.page.status !== 'draft'}
				<section class="flex flex-wrap gap-4 border-t border-line-soft pt-4">
					{#if data.page.status === 'published' && data.page.slug !== ''}
						<button type="submit" formaction="?/unpublish" class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux">Haal offline</button>
					{/if}
					{#if !data.page.system}
						<button type="submit" formaction="?/archive" class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux">Archiveer</button>
						<button type="button" class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux" onclick={() => (deleteOpen = true)}>Verwijder</button>
					{/if}
				</section>
			{/if}
		</div>

		{#if previewOpen}
			<div class="hidden xl:block">
				<div class="sticky top-20 h-[calc(100dvh-7rem)]">
					<PreviewPane {blocks} />
				</div>
			</div>
		{/if}
	</div>
</form>

<Dialog bind:open={scheduleOpen} title="Publicatie plannen">
	<div class="flex flex-col gap-6">
		<p>De pagina wordt automatisch gepubliceerd op het moment dat je kiest. {data.page.status === 'published' ? 'Tot dan blijft de huidige versie live.' : ''}</p>
		<Field label="Datum en uur" for="when">
			<Input id="when" type="datetime-local" bind:value={scheduledAt} />
		</Field>
		<div class="flex justify-end gap-3">
			<Button variant="quiet" onclick={() => (scheduleOpen = false)}>Annuleren</Button>
			<Button type="submit" form="page-form" formaction="?/schedule" loading={busy === 'schedule'} disabled={!scheduledAt}>Plan publicatie</Button>
		</div>
	</div>
</Dialog>

<Dialog bind:open={historyOpen} title="Geschiedenis" variant="drawer">
	<RevisionHistory revisions={data.revisions} {submit} />
</Dialog>

<ConfirmDialog
	bind:open={deleteOpen}
	title="Pagina verwijderen"
	message="Je verwijdert “{data.page.title}” en alle versies ervan. Dit kan je niet ongedaan maken."
	action="?/delete"
	confirmLabel="Verwijder pagina"
	typeToConfirm={data.page.title}
/>
