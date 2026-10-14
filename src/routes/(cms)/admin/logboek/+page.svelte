<script lang="ts">
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import { formatDate } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Logboek · Beheer</title></svelte:head>

<PageHeader
	eyebrow="Systeem"
	title="Logboek"
	description="Wie wat wijzigde, en elk webhook-event van de betaalprovider (opgeslagen vóór verwerking, voor idempotentie en replay)."
/>

<div class="mt-8 grid gap-10 xl:grid-cols-2">
	<section>
		<h2 class="type-eyebrow border-b border-line pb-2 text-bordeaux">Acties in het beheer</h2>
		<ol>
			{#each data.audit as a (a.id)}
				<li class="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line-soft py-2.5">
					<span class="tabular text-caption text-ink-soft">{formatDate(a.createdAt, 'time')}</span>
					<span><span class="font-mono text-caption text-bordeaux">{a.action}</span> · {a.target} <span class="text-caption text-ink-soft">door {a.actor}</span></span>
				</li>
			{:else}
				<li class="py-6 font-display text-xl text-ink-soft italic">Nog niets gebeurd. Rustig.</li>
			{/each}
		</ol>
	</section>
	<section>
		<h2 class="type-eyebrow border-b border-line pb-2 text-bordeaux">Webhook-events</h2>
		<ol>
			{#each data.webhooks as e (e.id)}
				<li class="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line-soft py-2.5">
					<span class="tabular text-caption text-ink-soft">{formatDate(e.createdAt, 'time')}</span>
					<span>
						<span class="font-mono text-caption text-bordeaux">{e.type}</span> · {e.result}
						<span class="block font-mono text-caption text-ink-soft">{e.eventId}</span>
					</span>
				</li>
			{:else}
				<li class="py-6 font-display text-xl text-ink-soft italic">Nog geen webhooks. Doe een testaankoop op de academy-pagina.</li>
			{/each}
		</ol>
	</section>
</div>
