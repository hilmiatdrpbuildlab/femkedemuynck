<!-- Academy chrome: focused. Monogram, course name, account. No marketing nav. -->
<script lang="ts">
	import { page } from '$app/state';
	import { Logo } from '$lib/components/editorial';
	import { formatDate } from '$lib/utils';
	import { cn } from '$lib/utils';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
	const links = [
		{ href: '/learn', label: 'Overzicht' },
		{ href: '/learn/account', label: 'Account' }
	];
	const active = (href: string) => (href === '/learn' ? page.url.pathname === '/learn' : page.url.pathname.startsWith(href));
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<a href="#les" class="type-eyebrow sr-only z-50 bg-bordeaux px-4 py-3 text-ivoire focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Naar de inhoud</a>

<header class="sticky top-0 z-40 border-b border-line-soft bg-paper">
	<div class="flex h-16 items-center justify-between gap-6 px-gutter">
		<div class="flex min-w-0 items-center gap-5">
			<a href="/" aria-label="Naar femkedemuynck.com" class="shrink-0"><Logo variant="mono" width={52} /></a>
			<span class="hidden h-6 w-px bg-line-soft sm:block" aria-hidden="true"></span>
			<a href="/learn" class="hidden truncate font-display text-xl text-bordeaux italic sm:block">{data.course.title}</a>
		</div>
		<nav aria-label="Leeromgeving" class="flex items-center gap-6">
			{#each links as l (l.href)}
				<a
					href={l.href}
					aria-current={active(l.href) ? 'page' : undefined}
					class={cn('type-eyebrow border-b pb-0.5 transition-colors duration-400', active(l.href) ? 'border-bordeaux text-bordeaux' : 'border-transparent text-espresso hover:border-bordeaux')}
					>{l.label}</a
				>
			{/each}
			{#if data.user && data.user.role !== 'student'}
				<a href="/admin" class="type-eyebrow border-b border-transparent pb-0.5 text-espresso hover:border-bordeaux">Beheer</a>
			{/if}
			<form method="POST" action="/logout">
				<button type="submit" class="type-eyebrow cursor-pointer border-b border-transparent pb-0.5 text-ink-soft hover:border-bordeaux">Uitloggen</button>
			</form>
		</nav>
	</div>
	{#if data.pastDue && data.access === 'active'}
		<p class="border-t border-line-soft bg-ivoire px-gutter py-2.5 text-ui text-espresso">
			<span class="text-bordeaux" aria-hidden="true">◆</span>
			Een termijn kon niet worden geïnd. Je toegang blijft actief tot {formatDate(data.pastDue)}.
			<a class="link-quiet ml-1" href="/learn/account">Bekijk je betalingen</a>
		</p>
	{/if}
</header>

<main id="les">
	{@render children()}
</main>
