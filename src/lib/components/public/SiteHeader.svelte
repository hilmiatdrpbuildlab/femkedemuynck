<!-- Site header after the brand book's website example: long lockup, spaced caps nav, one outline button. -->
<script lang="ts">
	import { page } from '$app/state';
	import { Button, Dialog, Icon } from '$lib/components/ui';
	import { Logo } from '$lib/components/editorial';
	import type { PublicUser } from '$lib/types';
	import { cn } from '$lib/utils';

	let { user }: { user: PublicUser | null } = $props();
	let menuOpen = $state(false);

	const nav = [
		{ href: '/over', label: 'Over' },
		{ href: '/academy', label: 'Academy' },
		{ href: '/brieven', label: 'Brieven' },
		{ href: '/gidsen', label: 'Gidsen' },
		{ href: '/contact', label: 'Contact' }
	];
	const isActive = (href: string) => page.url.pathname === href || page.url.pathname.startsWith(href + '/');
	const account = $derived(
		user
			? user.role === 'student'
				? { href: '/learn', label: 'Mijn cursus' }
				: { href: '/admin', label: 'Beheer' }
			: { href: '/login', label: 'Inloggen' }
	);
</script>

<a href="#inhoud" class="type-eyebrow sr-only z-50 bg-bordeaux px-4 py-3 text-ivoire focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Naar de inhoud</a>

<header class="sticky top-0 z-40 border-b border-line-soft bg-paper/95 backdrop-blur-[2px]">
	<div class="mx-auto flex h-20 max-w-wide items-center justify-between gap-8 px-gutter">
		<a href="/" aria-label="Femke De Muynck, naar de startpagina" class="shrink-0">
			<Logo variant="long" width={188} />
		</a>

		<nav aria-label="Hoofdmenu" class="hidden lg:block">
			<ul class="flex items-center gap-9">
				{#each nav as item (item.href)}
					<li>
						<a
							href={item.href}
							aria-current={isActive(item.href) ? 'page' : undefined}
							class={cn(
								'type-eyebrow border-b pb-1 transition-colors duration-400',
								isActive(item.href) ? 'border-bordeaux text-bordeaux' : 'border-transparent text-espresso hover:border-bordeaux'
							)}>{item.label}</a
						>
					</li>
				{/each}
			</ul>
		</nav>

		<div class="hidden items-center gap-7 lg:flex">
			<a href={account.href} class="type-eyebrow border-b border-transparent pb-1 text-bordeaux transition-colors duration-400 hover:border-bordeaux">{account.label}</a>
			<Button href="/contact" variant="secondary" size="sm">Plan een gesprek</Button>
		</div>

		<button
			type="button"
			class="-mr-2 flex cursor-pointer items-center gap-2 p-2 text-bordeaux lg:hidden"
			aria-expanded={menuOpen}
			aria-controls="site-menu"
			onclick={() => (menuOpen = true)}
		>
			<span class="type-eyebrow">Menu</span><Icon name="menu" />
		</button>
	</div>
</header>

<Dialog bind:open={menuOpen} title="Menu" variant="drawer">
	<nav id="site-menu" aria-label="Hoofdmenu">
		<ul class="border-t border-line-soft">
			{#each nav as item, i (item.href)}
				<li class="border-b border-line-soft">
					<a href={item.href} class="flex items-baseline gap-5 py-4" onclick={() => (menuOpen = false)}>
						<span class="type-eyebrow w-6 text-ink-soft">0{i + 1}</span>
						<span class="font-display text-3xl text-bordeaux italic">{item.label}</span>
					</a>
				</li>
			{/each}
		</ul>
		<div class="mt-10 flex flex-col gap-4">
			<Button href="/contact" variant="secondary" full onclick={() => (menuOpen = false)}>Plan een gesprek</Button>
			<a href={account.href} class="type-eyebrow self-start border-b border-bordeaux pb-1 text-bordeaux" onclick={() => (menuOpen = false)}>{account.label}</a>
		</div>
	</nav>
</Dialog>
