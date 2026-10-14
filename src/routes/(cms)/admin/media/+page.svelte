<!-- MediaLibrary: grid with hairline frames. Alt text is required. In production uploads go straight to object storage via presigned URLs. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '$app/forms';
	import ConfirmDialog from '$lib/components/cms/ConfirmDialog.svelte';
	import EmptyState from '$lib/components/cms/EmptyState.svelte';
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import { Button, Dialog, Field, Icon, Input, Select, Stripes, toast } from '$lib/components/ui';
	import { formatDate } from '$lib/utils';
	import { invalidateAll } from '$app/navigation';
	import { uploadFile } from '$lib/components/cms/upload';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let uploadOpen = $state(false);
	let busy = $state(false);
	let previewUrl = $state<string | null>(null);
	let file = $state<File | null>(null);
	let alt = $state('');
	let bucket = $state<'public' | 'private'>('public');
	let selectedId = $state<string | null>(null);
	let deleteOpen = $state(false);
	const selected = $derived(data.media.find((m) => m.id === selectedId));

	function onFile(e: Event) {
		file = (e.currentTarget as HTMLInputElement).files?.[0] ?? null;
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		previewUrl = file && file.type.startsWith('image/') ? URL.createObjectURL(file) : null;
	}

	/** Straight from the browser to the bucket (presigned PUT), then confirmed. */
	async function upload(e: SubmitEvent) {
		e.preventDefault();
		if (!file) return toast('Kies een bestand.', 'error');
		busy = true;
		try {
			const m = await uploadFile(file, { bucket, alt });
			toast(`${m.filename} is opgeladen.`);
			uploadOpen = false;
			file = null;
			alt = '';
			previewUrl = null;
			await invalidateAll();
		} catch (err) {
			toast((err as Error).message, 'error');
		} finally {
			busy = false;
		}
	}

	const submit: SubmitFunction = () => {
		busy = true;
		return async ({ result, update }) => {
			busy = false;
			if (result.type === 'success' || result.type === 'failure') toast(String(result.data?.message ?? ''), result.type === 'failure' ? 'error' : 'info');
			if (result.type === 'success') {
				uploadOpen = false;
				previewUrl = null;
			}
			await update();
		};
	};
	const kb = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.round(b / 1000)} KB`);
</script>

<svelte:head><title>Media · Beheer</title></svelte:head>

<PageHeader eyebrow="Inhoud" title="Media" description="Beelden voor pagina’s en brieven. Elke afbeelding krijgt een alt-tekst, zodat ze voor iedereen leesbaar is.">
	{#snippet actions()}<Button size="sm" onclick={() => (uploadOpen = true)}>Uploaden</Button>{/snippet}
</PageHeader>

{#if data.media.length}
	<ul class="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
		{#each data.media as m (m.id)}
			<li>
				<button type="button" class="group block w-full cursor-pointer text-left" onclick={() => (selectedId = m.id)}>
					<div class="aspect-square overflow-hidden border border-line-soft bg-wash p-2 transition-colors duration-400 group-hover:border-bordeaux">
						{#if m.url && m.mime.startsWith('image/')}
							<img src={m.url} alt={m.alt} class="size-full object-cover" loading="lazy" />
						{:else}
							<div class="flex size-full flex-col items-center justify-center gap-2 text-ink-soft"><Icon name="file" size={28} /><span class="type-eyebrow">{m.bucket === 'private' ? 'privé' : m.mime.split('/')[1]}</span></div>
						{/if}
					</div>
					<p class="mt-2 truncate text-caption">{m.filename}</p>
					<p class="truncate text-caption text-ink-soft">{m.alt || 'Geen alt-tekst'}</p>
				</button>
			</li>
		{/each}
	</ul>
{:else}
	<div class="mt-10 grid items-center gap-10 border-t border-line-soft pt-10 md:grid-cols-2">
		<Stripes tone="hemel-diagonal" class="aspect-[4/3] border border-line-soft" aria-hidden="true" />
		<EmptyState text="Nog geen beelden. Begin met een portret voor de startpagina." />
	</div>
{/if}

<Dialog bind:open={uploadOpen} title="Uploaden">
	<form onsubmit={upload} class="flex flex-col gap-5">
		<p class="text-caption text-ink-soft">
			{data.storageMode === 'neon-s3' ? 'Het bestand gaat rechtstreeks naar Neon object storage, via een ondertekende link.' : 'Lokale opslag (geen Neon storage ingesteld): het bestand wordt in de database bewaard.'}
		</p>
		<Field label="Bestand" for="file" hint="jpg, png, webp, avif, gif, pdf, docx of xlsx · max 25 MB">
			<input id="file" type="file" accept="image/*,application/pdf,.docx,.xlsx" required onchange={onFile} class="text-ui file:mr-4 file:cursor-pointer file:border file:border-bordeaux file:bg-paper file:px-4 file:py-2 file:text-bordeaux" />
		</Field>
		{#if previewUrl}<img src={previewUrl} alt="" class="max-h-48 self-start border border-line-soft" />{/if}
		<Field label="Alt-tekst" for="alt" hint="Beschrijf wat er te zien is, in één zin. Bijv. “Femke aan haar bureau, met een kop koffie.”">
			<Input id="alt" bind:value={alt} />
		</Field>
		<Field label="Opslag" for="bucket">
			<Select id="bucket" bind:value={bucket} options={[{ value: 'public', label: 'Publiek (voor de website)' }, { value: 'private', label: 'Privé (alleen via ondertekende link)' }]} />
		</Field>
		<div class="flex justify-end"><Button type="submit" loading={busy}>Upload</Button></div>
	</form>
</Dialog>

<Dialog open={!!selected} title={selected?.filename ?? ''} variant="drawer" onclose={() => (selectedId = null)}>
	{#if selected}
		{#if selected.url && selected.mime.startsWith('image/')}<img src={selected.url} alt={selected.alt} class="w-full border border-line-soft" />{/if}
		<dl class="tabular mt-5 grid grid-cols-[7rem_1fr] gap-y-1 text-caption">
			<dt class="text-ink-soft">Type</dt><dd>{selected.mime}</dd>
			<dt class="text-ink-soft">Afmetingen</dt><dd>{selected.width && selected.height ? `${selected.width} × ${selected.height}` : '—'}</dd>
			<dt class="text-ink-soft">Grootte</dt><dd>{kb(selected.size)}</dd>
			<dt class="text-ink-soft">Opslag</dt><dd>{selected.bucket === 'public' ? 'Publiek' : 'Privé'}</dd>
			<dt class="text-ink-soft">Opgeladen</dt><dd>{formatDate(selected.createdAt, 'time')}</dd>
			<dt class="text-ink-soft">Gebruikt op</dt><dd>{selected.usedOn.length ? selected.usedOn.join(', ') : 'Nergens'}</dd>
		</dl>
		<form method="POST" action="?/alt" use:enhance={submit} class="mt-6 flex flex-col gap-3">
			<input type="hidden" name="id" value={selected.id} />
			<Field label="Alt-tekst" for="sel-alt"><Input id="sel-alt" name="alt" value={selected.alt} class="h-10 text-ui" /></Field>
			<div><Button type="submit" variant="secondary" size="sm">Bewaar</Button></div>
		</form>
		<div class="mt-8 border-t border-line-soft pt-4">
			<button type="button" class="type-eyebrow cursor-pointer text-ink-soft hover:text-bordeaux" onclick={() => (deleteOpen = true)}>Verwijder</button>
		</div>
		<ConfirmDialog
			bind:open={deleteOpen}
			title="Beeld verwijderen"
			message="Je verwijdert {selected.filename}. Beelden die nog op een pagina staan, kun je niet verwijderen."
			action="?/delete"
			fields={{ id: selected.id }}
			confirmLabel="Verwijder"
			onresult={(ok, msg) => {
				toast(msg ?? '', ok ? 'info' : 'error');
				if (ok) selectedId = null;
			}}
		/>
	{/if}
</Dialog>
