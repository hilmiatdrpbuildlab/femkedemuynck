<script lang="ts">
	import { Button, Container, Section } from '$lib/components/ui';
	import Seo from '$lib/components/public/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Seo title="Brieven · Femke De Muynck" noindex />

<Section animate={false}>
	<Container size="prose" class="text-center">
		<p class="type-eyebrow text-bordeaux">— Brieven —</p>
		{#if data.ok}
			<h1 class="type-h1 mt-6">Welkom, je bent <span class="accent-roman">ingeschreven</span>.</h1>
			<p class="type-epigraph mt-6 text-ink">De eerste brief komt vrijdag. Lees mee onder een warme drank.</p>
		{:else}
			<h1 class="type-h1 mt-6">Deze link werkt <span class="accent-roman">niet</span> meer.</h1>
			<p class="type-epigraph mt-6 text-ink">Misschien is hij al gebruikt. Schrijf je gerust opnieuw in.</p>
		{/if}
		<div class="mt-10"><Button href="/brieven" variant="secondary">Naar de brieven</Button></div>
	</Container>
</Section>
