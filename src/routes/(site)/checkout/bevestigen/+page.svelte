<!--
	Return from the payment page. This screen only *waits*: the signed webhook is what creates
	access. It polls the order quietly and then shows the welcome. No confetti.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Button, Container, Link, Section, Stamp } from '$lib/components/ui';
	import Seo from '$lib/components/public/Seo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	// svelte-ignore state_referenced_locally
	let access = $state<string>(data.access);
	// svelte-ignore state_referenced_locally
	let firstPayment = $state<string>(data.firstPayment);

	const phase = $derived(access === 'active' ? 'done' : firstPayment === 'failed' ? 'failed' : 'waiting');

	onMount(() => {
		if (phase !== 'waiting') return;
		let tries = 0;
		const timer = setInterval(async () => {
			tries++;
			const res = await fetch(`/api/orders/${data.orderId}`);
			if (res.ok) {
				const j = (await res.json()) as { access: string; firstPayment: string };
				access = j.access;
				firstPayment = j.firstPayment;
			}
			if (access === 'active' || firstPayment === 'failed' || tries > 40) clearInterval(timer);
		}, 1500);
		return () => clearInterval(timer);
	});
</script>

<Seo title="Betaling · The Paid Creator Academy" noindex />

<Section animate={false}>
	<Container size="prose" class="text-center">
		{#if phase === 'waiting'}
			<p class="type-eyebrow text-bordeaux">— Bestelling {data.number} —</p>
			<h1 class="type-h1 mt-6">We bevestigen je <span class="accent-roman">betaling</span>.</h1>
			<p class="type-epigraph mt-6 text-ink">Dat duurt meestal enkele seconden. Je mag deze pagina gewoon open laten.</p>
			<div class="mx-auto mt-10 h-px w-40 overflow-hidden bg-line-soft" aria-hidden="true">
				<div class="h-px w-1/3 animate-pulse bg-bordeaux"></div>
			</div>
		{:else if phase === 'done'}
			<div class="flex justify-center"><Stamp ring="WELKOM · THE PAID CREATOR ACADEMY · " monogram="FdM" size={128} label="Welkom" /></div>
			<p class="type-eyebrow mt-8 text-bordeaux">— Bestelling {data.number} —</p>
			<h1 class="type-h1 mt-6">Welkom, je bent <span class="accent-roman">binnen</span>.</h1>
			<p class="type-epigraph mt-6 text-ink">
				Je bevestiging en factuur staan in je inbox ({data.email}). Begin wanneer het jou past.
			</p>
			<div class="mt-10 flex flex-col items-center gap-5">
				<Button href="/learn">Naar mijn cursus</Button>
				<p class="text-small text-ink-soft">Geen e-mail gekregen? Je factuur staat ook in <Link href="/learn/account">je account</Link>.</p>
			</div>
		{:else}
			<p class="type-eyebrow text-bordeaux">— Bestelling {data.number} —</p>
			<h1 class="type-h1 mt-6">Dat lukte niet <span class="accent-roman">helemaal</span>.</h1>
			<p class="type-epigraph mt-6 text-ink">Je betaling is niet gelukt en er is niets aangerekend. Probeer het rustig opnieuw.</p>
			<div class="mt-10"><Button href="/checkout?plan={data.planId}&mislukt=1" variant="secondary">Opnieuw proberen</Button></div>
		{/if}
	</Container>
</Section>
