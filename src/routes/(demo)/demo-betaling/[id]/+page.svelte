<!--
	Demo payment provider page. Deliberately plain and "not the brand": in production this is
	the provider's hosted checkout. A banner makes clear that nothing is charged.
-->
<script lang="ts">
	import { Button, Radio } from '$lib/components/ui';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let method = $state('bancontact');
	const methods = [
		{ value: 'bancontact', label: 'Bancontact' },
		{ value: 'card', label: 'Kredietkaart' },
		{ value: 'ideal', label: 'iDEAL' }
	];
</script>

<svelte:head>
	<title>Demo-betaling · {data.amount}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="min-h-dvh bg-wash px-4 py-10 font-sans text-espresso">
	<p class="mx-auto max-w-md border border-line-soft bg-ivoire px-4 py-3 text-center text-ui">
		<strong class="font-medium">Demo-betaalomgeving.</strong> Er wordt niets aangerekend. In productie is dit de betaalpagina van Mollie of Stripe.
	</p>

	<main class="mx-auto mt-6 max-w-md border border-line-soft bg-paper p-8">
		<p class="text-small tracking-wide text-ink-soft uppercase">demo-pay · beveiligde betaling</p>
		<p class="tabular mt-4 text-4xl font-medium">{data.amount}</p>
		<p class="mt-1 text-ui text-ink-soft">{data.description}</p>
		<p class="mt-1 text-small text-ink-soft">Aan: Femke De Muynck Coaching</p>

		{#if data.status === 'open'}
			<form method="POST" class="mt-8 flex flex-col gap-6">
				<fieldset class="flex flex-col gap-3 border-y border-line-soft py-5">
					<legend class="mb-3 text-small text-ink-soft">Betaalmethode</legend>
					{#each methods as m (m.value)}
						<Radio name="method" value={m.value} bind:group={method}>{m.label}</Radio>
					{/each}
				</fieldset>
				<Button type="submit" name="outcome" value="paid" full>Betaal {data.amount}</Button>
				<div class="flex justify-between gap-4 text-ui">
					<button type="submit" name="outcome" value="failed" class="link-quiet cursor-pointer">Simuleer een mislukte betaling</button>
					<button type="submit" name="outcome" value="cancel" class="cursor-pointer border-b border-transparent text-ink-soft hover:border-current">Annuleren</button>
				</div>
			</form>
		{:else}
			<p class="mt-8 border-t border-line-soft pt-6 text-ui">Deze betaalsessie is afgerond ({data.status}).</p>
			<p class="mt-4"><a class="link-quiet" href={data.returnPath}>Terug naar de winkel</a></p>
		{/if}
	</main>
</div>
