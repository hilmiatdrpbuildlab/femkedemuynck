<!-- Footer after her sales page: Paper under a hairline, logo, spaced-caps links in her muted brown, the newsletter, a small legal line. -->
<script lang="ts">
	import { Logo } from '$lib/components/editorial';
	import NewsletterForm from './NewsletterForm.svelte';

	const columns = [
		{
			title: 'Femke De Muynck',
			links: [
				{ href: '/over', label: 'Over Femke' },
				{ href: '/ugc', label: 'UGC-portfolio' },
				{ href: '/mediakit', label: 'Media kit' },
				{ href: '/academy', label: 'The Paid Creator Academy' },
				{ href: '/brieven', label: 'Brieven' },
				{ href: '/gidsen', label: 'Gidsen & e-books' },
				{ href: '/contact', label: 'Contact' }
			]
		},
		{
			title: 'Juridisch',
			links: [
				{ href: '/algemene-voorwaarden', label: 'Algemene voorwaarden' },
				{ href: '/privacy', label: 'Privacy' },
				{ href: '/cookies', label: 'Cookies' },
				{ href: '/colofon', label: 'Colofon' }
			]
		}
	];
</script>

<footer class="border-t border-line-soft bg-paper text-espresso">
	<div class="mx-auto grid max-w-page gap-12 px-5 pt-14 pb-12 lg:grid-cols-12">
		<div class="lg:col-span-4">
			<Logo variant="long" width={190} />
			<p class="mt-6 max-w-xs font-display text-[1.375rem] leading-snug text-bordeaux italic">
				Veel te ambitieus voor een <span class="accent-roman">realistisch</span> leven.
			</p>
		</div>
		{#each columns as col (col.title)}
			<nav aria-label={col.title} class="lg:col-span-2">
				<p class="type-eyebrow text-bordeaux">{col.title}</p>
				<ul class="mt-5 space-y-3 font-sans text-[11px] leading-snug tracking-[0.22em] text-ink-soft uppercase">
					{#each col.links as link (link.href)}
						<li><a href={link.href} class="transition-colors duration-300 hover:text-bordeaux">{link.label}</a></li>
					{/each}
				</ul>
			</nav>
		{/each}
		<div class="rounded-lg bg-ivoire p-6 sm:p-8 lg:col-span-4">
			<p class="type-eyebrow text-bordeaux">In je mailbox</p>
			<p class="mt-4 text-[0.9375rem] text-ink-soft">Wat ik leer als creator, gewoon gedeeld. Uitschrijven kan altijd.</p>
			<NewsletterForm underline class="mt-4" />
		</div>
	</div>
	<div class="mx-auto max-w-page px-5 pb-[calc(48px+env(safe-area-inset-bottom,0px))]">
		<div class="flex flex-col gap-2 border-t border-bordeaux/12 pt-5 text-[11px] leading-[1.8] tracking-[0.02em] text-ink-soft sm:flex-row sm:justify-between">
			<p>© 2026 FDM Collective BV · built by <a class="underline underline-offset-2 hover:text-bordeaux" href="https://drpbuildlab.com" target="_blank" rel="noopener">DRP BuildLab</a></p>
			<p>Karel Ledeganckstraat 33, 9940 Evergem · btw BE 1044.713.259 · <a class="hover:text-bordeaux" href="mailto:ugc@byfxm.com">ugc@byfxm.com</a></p>
		</div>
	</div>
</footer>
