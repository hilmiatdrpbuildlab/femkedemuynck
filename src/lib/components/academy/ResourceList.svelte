<!-- ResourceList: file type eyebrow, title, size, quiet download link (short-lived signed URL). -->
<script lang="ts">
	let { resources }: { resources: Array<{ id: string; label: string; fileType: string; sizeKb: number; url: string }> } = $props();
	const size = (kb: number) => (kb >= 1000 ? `${(kb / 1000).toFixed(1).replace('.', ',')} MB` : `${kb} KB`);
</script>

{#if resources.length}
	<div>
		<p class="type-eyebrow text-bordeaux">Werkbladen bij deze les</p>
		<ul class="mt-3 border-t border-line-soft">
			{#each resources as r (r.id)}
				<li class="flex items-center gap-4 border-b border-line-soft py-3">
					<span class="type-eyebrow w-12 shrink-0 text-ink-soft">{r.fileType}</span>
					<span class="flex-1 text-ui">{r.label}</span>
					<span class="tabular hidden text-caption text-ink-soft sm:inline">{size(r.sizeKb)}</span>
					<a href={r.url} class="type-eyebrow link-quiet" download>Download</a>
				</li>
			{/each}
		</ul>
	</div>
{/if}
