<!--
	Site header after her sales page: 68px sticky Paper bar with blur and a hairline, spaced-caps nav whose
	underline grows from the left, one small pill CTA. Mobile: a round outlined burger opens a full-screen
	Paper menu with large italic links, hairlines and the Sky stripe band at its foot.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { Button, Dialog } from '$lib/components/ui';
	import { Logo } from '$lib/components/editorial';
	import type { PublicUser } from '$lib/types';
	import { cn } from '$lib/utils';

	let { user }: { user: PublicUser | null } = $props();
	let menuOpen = $state(false);

	const nav = [
		{ href: '/over', label: 'Over' },
		{ href: '/ugc', label: 'UGC' },
		{ href: '/mediakit', label: 'Media kit' },
		{ href: '/academy', label: 'Academy' },
		{ href: '/brieven', label: 'Brieven' },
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

<a href="#inhoud" class="type-eyebrow sr-only z-50 bg-bordeaux px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Naar de inhoud</a>

<header class="sticky top-0 z-40 border-b border-line-soft bg-paper/92 backdrop-blur-[14px]">
	<div class="mx-auto flex h-[68px] max-w-page items-center justify-between gap-4 px-5">
		<a href="/" aria-label="Femke De Muynck, naar de startpagina" class="shrink-0">
			<Logo variant="long" width={172} class="max-[480px]:w-[150px]!" />
		</a>

		<nav aria-label="Hoofdmenu" class="hidden min-[1061px]:block">
			<ul class="flex items-center gap-7">
				{#each nav as item (item.href)}
					<li>
						<a
							href={item.href}
							aria-current={isActive(item.href) ? 'page' : undefined}
							class={cn(
								'relative block py-1.5 font-sans text-[11px] tracking-[0.24em] uppercase',
								'after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-bordeaux after:transition-transform after:duration-[350ms] after:ease-quiet',
								isActive(item.href) ? 'text-bordeaux after:scale-x-100' : 'text-espresso after:scale-x-0 hover:after:scale-x-100'
							)}>{item.label}</a
						>
					</li>
				{/each}
			</ul>
		</nav>

		<div class="flex items-center gap-2.5">
			<a
				href={account.href}
				class="relative hidden py-1.5 font-sans text-[11px] tracking-[0.24em] text-bordeaux uppercase after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-bordeaux after:transition-transform after:duration-[350ms] after:ease-quiet hover:after:scale-x-100 min-[1061px]:mr-3 min-[1061px]:block"
				>{account.label}</a
			>
			<Button href="/ugc#contact" size="sm" class="max-[480px]:hidden">Samenwerken</Button>
			<button
				type="button"
				class="relative size-[46px] shrink-0 cursor-pointer rounded-full border border-bordeaux min-[1061px]:hidden"
				aria-expanded={menuOpen}
				aria-controls="site-menu"
				aria-label="Menu openen"
				onclick={() => (menuOpen = true)}
			>
				<span class="absolute inset-x-[13px] top-[18px] h-[1.5px] bg-bordeaux" aria-hidden="true"></span>
				<span class="absolute inset-x-[13px] top-[26px] h-[1.5px] bg-bordeaux" aria-hidden="true"></span>
			</button>
		</div>
	</div>
</header>

<Dialog bind:open={menuOpen} title="Menu" variant="fullscreen">
	<nav id="site-menu" aria-label="Hoofdmenu" class="flex min-h-full flex-col gap-7 pb-[90px]">
		<ul>
			{#each nav as item (item.href)}
				<li>
					<a
						href={item.href}
						aria-current={isActive(item.href) ? 'page' : undefined}
						class="flex items-center justify-between border-b border-line-soft py-2.5 font-display text-[clamp(34px,9vw,48px)] leading-[1.1] text-bordeaux italic"
						onclick={() => (menuOpen = false)}
					>
						<span>{item.label}</span><span class="font-sans text-lg not-italic opacity-50" aria-hidden="true">→</span>
					</a>
				</li>
			{/each}
		</ul>
		<div class="flex flex-col items-start gap-3.5">
			<Button href="/ugc#contact" onclick={() => (menuOpen = false)}>Samenwerken</Button>
			<a href={account.href} class="font-sans text-xs tracking-[0.16em] text-ink-soft uppercase" onclick={() => (menuOpen = false)}>{account.label}</a>
		</div>
	</nav>
	<div class="stripes-sky pointer-events-none fixed inset-x-0 bottom-0 h-[90px] opacity-90" aria-hidden="true"></div>
</Dialog>
