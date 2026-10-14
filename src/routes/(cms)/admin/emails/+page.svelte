<script lang="ts">
	import PageHeader from '$lib/components/cms/PageHeader.svelte';
	import EmptyState from '$lib/components/cms/EmptyState.svelte';
	import { StatusBadge } from '$lib/components/ui';
	import { cn, formatDate } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>E-mails · Beheer</title></svelte:head>

<PageHeader
	eyebrow="Contact"
	title="E-mails (outbox)"
	description="Alle transactionele e-mails die de site verstuurde. In de demo vertrekt er niets echt: in productie verstuurt Brevo ze, vanuit een geverifieerd domein."
/>

{#if data.list.length}
	<div class="mt-6 grid gap-6 xl:grid-cols-[24rem_1fr]">
		<ul class="max-h-[75dvh] overflow-y-auto border-t border-line">
			{#each data.list as m (m.id)}
				<li>
					<a
						href="?id={m.id}"
						data-sveltekit-noscroll
						class={cn('block border-b border-line-soft px-2 py-3 transition-colors duration-400 hover:bg-wash', data.current?.id === m.id && 'bg-wash')}
					>
						<span class="flex items-center justify-between gap-3">
							<span class="type-eyebrow text-bordeaux">{m.label}</span>
							<span class="tabular text-caption text-ink-soft">{formatDate(m.createdAt, 'time')}</span>
						</span>
						<span class="mt-1 block truncate">{m.subject}</span>
						<span class="block truncate text-caption text-ink-soft">aan {m.to}</span>
					</a>
				</li>
			{/each}
		</ul>
		{#if data.current}
			<div class="flex flex-col border border-line-soft">
				<div class="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-4 py-3">
					<div>
						<p class="font-medium">{data.current.subject}</p>
						<p class="text-caption text-ink-soft">aan {data.current.to} · van hallo@femkedemuynck.com</p>
					</div>
					<StatusBadge status="sent" />
				</div>
				<iframe title="Voorbeeld van de e-mail" srcdoc={data.current.html} sandbox="" class="h-[70dvh] w-full border-0 bg-paper"></iframe>
			</div>
		{/if}
	</div>
{:else}
	<EmptyState text="Nog geen e-mails verstuurd." />
{/if}
