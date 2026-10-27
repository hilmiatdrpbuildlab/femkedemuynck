<!-- Footer on Ivoire: monogram, one-sentence bio, the single underline newsletter field, legal links. -->
<script lang="ts">
	import { Logo } from '$lib/components/editorial';
	import NewsletterForm from './NewsletterForm.svelte';

	const columns = [
		{
			title: 'Maison Bordeaux',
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

<footer class="bg-ivoire text-espresso">
	<div class="mx-auto grid max-w-page gap-14 px-gutter py-20 lg:grid-cols-12">
		<div class="lg:col-span-4">
			<Logo variant="mono" width={96} />
			<p class="type-epigraph mt-6 max-w-xs text-espresso">
				Een rustige gids voor wie zichzelf wat zachter wil leren benaderen.
			</p>
		</div>
		{#each columns as col (col.title)}
			<nav aria-label={col.title} class="lg:col-span-2">
				<p class="type-eyebrow text-bordeaux">{col.title}</p>
				<ul class="mt-5 space-y-3 text-ui">
					{#each col.links as link (link.href)}
						<li><a href={link.href} class="border-b border-transparent pb-0.5 transition-colors duration-400 hover:border-bordeaux">{link.label}</a></li>
					{/each}
				</ul>
			</nav>
		{/each}
		<div class="lg:col-span-4">
			<p class="type-eyebrow text-bordeaux">Brieven · eens per week</p>
			<p class="mt-5 text-ui">Soms een brief, soms een stilte. Uitschrijven kan altijd.</p>
			<NewsletterForm underline class="mt-4" />
		</div>
	</div>
	<div class="border-t border-bordeaux/25">
		<div class="mx-auto flex max-w-page flex-col items-center justify-between gap-3 px-gutter py-6 sm:flex-row">
			<p class="type-eyebrow text-bordeaux">— Maison Bordeaux · Coaching · MMXXVI —</p>
			<p class="type-caption text-espresso/70">Gent · België · femke@maisonbordeaux.be</p>
		</div>
	</div>
</footer>
