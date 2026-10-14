<!-- Shown when there is no active enrolment. Kind words, one way forward. -->
<script lang="ts">
	import { Button, Container, Section } from '$lib/components/ui';

	let { access }: { access: string } = $props();
</script>

<Section animate={false}>
	<Container size="prose" class="text-center">
		<p class="type-eyebrow text-bordeaux">— The Paid Creator Academy —</p>
		{#if access === 'paused'}
			<h1 class="type-h1 mt-6">Je toegang staat even op <span class="accent-roman">pauze</span>.</h1>
			<p class="type-epigraph mt-6 text-ink">Een termijn van je betaalplan kon niet worden geïnd. Zodra die in orde is, ga je verder waar je was. Je voortgang blijft bewaard.</p>
			<div class="mt-10"><Button href="/learn/account">Bekijk je betalingen</Button></div>
		{:else if access === 'revoked'}
			<h1 class="type-h1 mt-6">Je inschrijving is <span class="accent-roman">afgesloten</span>.</h1>
			<p class="type-epigraph mt-6 text-ink">Je bestelling werd terugbetaald. Dank je dat je het wilde proberen. Je bent altijd welkom terug.</p>
			<div class="mt-10"><Button href="/academy" variant="secondary">Bekijk de academy</Button></div>
		{:else}
			<h1 class="type-h1 mt-6">Hier begint je <span class="accent-roman">cursus</span>.</h1>
			<p class="type-epigraph mt-6 text-ink">Je hebt nog geen toegang tot The Paid Creator Academy. Bekijk de modules en kies een betaalplan dat bij je past.</p>
			<div class="mt-10"><Button href="/academy">Bekijk de academy</Button></div>
		{/if}
	</Container>
</Section>
