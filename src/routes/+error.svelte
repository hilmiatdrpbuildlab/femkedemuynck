<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui';
	import { Logo } from '$lib/components/editorial';
</script>

<svelte:head><title>{page.status === 404 ? 'Niet gevonden' : 'Er ging iets mis'} · Femke De Muynck</title></svelte:head>

<main class="flex min-h-dvh flex-col items-center justify-center bg-paper px-gutter py-20 text-center">
	<a href="/" aria-label="Naar de startpagina"><Logo variant="mono" width={88} /></a>
	<p class="type-eyebrow mt-12 text-bordeaux">— {page.status} —</p>
	<h1 class="type-h1 mt-6 max-w-[14ch]">
		{#if page.status === 404}Deze weg loopt <span class="accent-roman">hier</span> dood.{:else}Even <span class="accent-roman">pauze</span>.{/if}
	</h1>
	<p class="type-epigraph mt-6 max-w-md text-ink">
		{page.error?.message ?? 'Er ging iets mis.'} Geen haast: je kan rustig terug naar het begin.
	</p>
	<div class="mt-10"><Button href="/" variant="secondary">Terug naar het begin</Button></div>
</main>
