<script lang="ts">
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import StatTile from '$lib/components/cms/StatTile.svelte';
	import { Button, Link, StatusBadge } from '$lib/components/ui';
	import { formatDate } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const firstName = $derived(data.user.name.split(' ')[0]);
</script>

<svelte:head><title>Dashboard · Beheer</title></svelte:head>

<PageHeader eyebrow="Dashboard" title="Dag {firstName}, rustig begin van de dag.">
	{#snippet actions()}
		<Button href="/admin/paginas" variant="secondary" size="sm">Pagina’s</Button>
		<Button href="/admin/brieven/nieuw" size="sm">Nieuwe brief</Button>
	{/snippet}
</PageHeader>

<section class="mt-8 grid gap-8 sm:grid-cols-2 xl:grid-cols-4" aria-label="Kerncijfers">
	<StatTile label="Actieve studenten" value={data.stats.active} note={data.stats.activeNote} href={data.admin ? '/admin/gebruikers' : undefined} />
	<StatTile label="Omzet deze maand" value={data.stats.revenue} note={data.stats.revenueNote} href={data.admin ? '/admin/bestellingen' : undefined} />
	<StatTile label="Open termijnen" value={data.stats.open} note={data.stats.openNote} href={data.admin ? '/admin/bestellingen?status=past_due' : undefined} />
	<StatTile label="Brieven-lezers" value={data.stats.subs} note={data.stats.subsNote} href="/admin/berichten" />
</section>

<div class="mt-12 grid gap-12 xl:grid-cols-[1.4fr_1fr]">
	{#if data.admin}
		<section>
			<div class="flex items-baseline justify-between border-b border-line pb-2">
				<h2 class="type-eyebrow text-bordeaux">Laatste bestellingen</h2>
				<Link href="/admin/bestellingen" class="type-eyebrow">Alle bestellingen</Link>
			</div>
			<ul>
				{#each data.recentOrders as o (o.id)}
					<li class="border-b border-line-soft">
						<a href="/admin/bestellingen/{o.id}" class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 transition-colors duration-400 hover:bg-wash sm:grid-cols-[7rem_1fr_auto_auto]">
							<span class="tabular text-ink-soft">{o.number}</span>
							<span>{o.name} <span class="text-ink-soft">· {o.plan}</span></span>
							<span class="tabular hidden sm:inline">{o.total}</span>
							<StatusBadge status={o.status} />
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<section>
		<div class="flex items-baseline justify-between border-b border-line pb-2">
			<h2 class="type-eyebrow text-bordeaux">Berichten</h2>
			<Link href="/admin/berichten" class="type-eyebrow">Alle berichten</Link>
		</div>
		{#each data.messages as m (m.id)}
			<article class="border-b border-line-soft py-4">
				<p class="flex items-center gap-2">
					{#if !m.read}<span class="text-bordeaux" aria-label="ongelezen">◆</span>{/if}
					<span class="font-medium">{m.name}</span><span class="text-ink-soft">· {m.topic} · {formatDate(m.createdAt, 'time')}</span>
				</p>
				<p class="mt-1 line-clamp-2 text-ink-soft">{m.message}</p>
			</article>
		{:else}
			<p class="py-6 font-display text-xl text-ink-soft italic">Geen nieuwe berichten. Een rustige inbox.</p>
		{/each}

		<div class="mt-8 bg-ivoire p-5">
			<p class="type-eyebrow text-bordeaux">Concepten</p>
			<p class="mt-2">Er {data.drafts === 1 ? 'staat' : 'staan'} <strong class="font-medium">{data.drafts}</strong> {data.drafts === 1 ? 'concept' : 'concepten'} klaar om af te werken.</p>
			<p class="mt-3"><Link href="/admin/brieven" class="type-eyebrow">Bekijk de brieven</Link></p>
		</div>
	</section>
</div>
