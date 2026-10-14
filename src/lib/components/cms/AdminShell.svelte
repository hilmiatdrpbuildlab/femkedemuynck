<!--
	AdminShell: left nav on Ivoire, eyebrow group labels, active item = Bordeaux text + 1px left rule.
	Dense (text-ui) but still soft: the palette and fonts stay, decoration goes.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { Dialog, Icon } from '$lib/components/ui';
	import type { IconName } from '$lib/components/ui/icon/Icon.svelte';
	import { Logo } from '$lib/components/editorial';
	import type { PublicUser } from '$lib/types';
	import { cn } from '$lib/utils';

	let { user, counts, children }: { user: PublicUser; counts: { messages: number; pastDue: number }; children: Snippet } = $props();
	let navOpen = $state(false);

	type Item = { href: string; label: string; icon: IconName; badge?: number; adminOnly?: boolean };
	const groups: Array<{ label: string; items: Item[] }> = $derived([
		{ label: 'Overzicht', items: [{ href: '/admin', label: 'Dashboard', icon: 'home' }] },
		{
			label: 'Inhoud',
			items: [
				{ href: '/admin/paginas', label: 'Pagina’s', icon: 'layers' },
				{ href: '/admin/brieven', label: 'Brieven & gidsen', icon: 'pen' },
				{ href: '/admin/media', label: 'Media', icon: 'image' }
			]
		},
		{
			label: 'Academy',
			items: [
				{ href: '/admin/cursus', label: 'Cursusbouwer', icon: 'book' },
				{ href: '/admin/prijzen', label: 'Prijzen', icon: 'receipt', adminOnly: true },
				{ href: '/admin/bestellingen', label: 'Bestellingen', icon: 'receipt', badge: counts.pastDue, adminOnly: true },
				{ href: '/admin/gebruikers', label: 'Gebruikers', icon: 'users', adminOnly: true }
			]
		},
		{
			label: 'Contact',
			items: [
				{ href: '/admin/berichten', label: 'Berichten & lijsten', icon: 'mail', badge: counts.messages },
				{ href: '/admin/emails', label: 'E-mails (outbox)', icon: 'mail', adminOnly: true }
			]
		},
		{
			label: 'Systeem',
			items: [
				{ href: '/admin/logboek', label: 'Logboek', icon: 'history', adminOnly: true },
				{ href: '/admin/styleguide', label: 'Styleguide', icon: 'sparkle' }
			]
		}
	]);
	const isActive = (href: string) => (href === '/admin' ? page.url.pathname === '/admin' : page.url.pathname.startsWith(href));
</script>

{#snippet nav()}
	<nav aria-label="Beheer" class="flex flex-col gap-7">
		{#each groups as g (g.label)}
			{@const items = g.items.filter((i) => !i.adminOnly || user.role === 'admin')}
			{#if items.length}
				<div>
					<p class="type-eyebrow px-4 text-ink-soft">{g.label}</p>
					<ul class="mt-2">
						{#each items as item (item.href)}
							<li>
								<a
									href={item.href}
									onclick={() => (navOpen = false)}
									aria-current={isActive(item.href) ? 'page' : undefined}
									class={cn(
										'flex items-center gap-3 border-l py-2 pr-3 pl-4 text-ui transition-colors duration-400',
										isActive(item.href) ? 'border-bordeaux text-bordeaux' : 'border-transparent text-espresso hover:border-bordeaux/40'
									)}
								>
									<Icon name={item.icon} size={16} />
									<span class="flex-1">{item.label}</span>
									{#if item.badge}<span class="tabular bg-bordeaux px-1.5 text-caption text-ivoire">{item.badge}</span>{/if}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		{/each}
	</nav>
{/snippet}

<div class="min-h-dvh bg-paper text-ui lg:grid lg:grid-cols-[15.5rem_1fr]">
	<aside class="hidden border-r border-line-soft bg-ivoire lg:block">
		<div class="sticky top-0 flex h-dvh flex-col overflow-y-auto py-6">
			<a href="/admin" class="mb-8 flex items-center gap-3 px-4">
				<Logo variant="mono" width={44} />
				<span class="type-eyebrow text-bordeaux">Beheer</span>
			</a>
			{@render nav()}
			<div class="mt-auto border-t border-bordeaux/20 px-4 pt-5">
				<p class="truncate text-ui text-espresso">{user.name}</p>
				<p class="type-eyebrow text-ink-soft">{user.role === 'admin' ? 'Beheerder' : 'Redacteur'}</p>
				<div class="mt-3 flex gap-4">
					<a href="/" class="type-eyebrow border-b border-transparent text-bordeaux hover:border-bordeaux">Bekijk site</a>
					<form method="POST" action="/logout">
						<button class="type-eyebrow cursor-pointer border-b border-transparent text-ink-soft hover:border-current">Uitloggen</button>
					</form>
				</div>
			</div>
		</div>
	</aside>

	<div class="min-w-0">
		<div class="flex items-center justify-between border-b border-line-soft bg-ivoire px-4 py-3 lg:hidden">
			<a href="/admin" class="flex items-center gap-3"><Logo variant="mono" width={40} /><span class="type-eyebrow text-bordeaux">Beheer</span></a>
			<button type="button" class="flex cursor-pointer items-center gap-2 text-bordeaux" onclick={() => (navOpen = true)}>
				<span class="type-eyebrow">Menu</span><Icon name="menu" />
			</button>
		</div>
		<main id="beheer" class="px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
			{@render children()}
		</main>
	</div>
</div>

<Dialog bind:open={navOpen} title="Beheer" variant="drawer" side="left" class="bg-ivoire!">
	{@render nav()}
</Dialog>
