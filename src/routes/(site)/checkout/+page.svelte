<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, Checkbox, Container, Field, Input, Link, Section, Select } from '$lib/components/ui';
	import CheckoutSummary from '$lib/components/public/CheckoutSummary.svelte';
	import PaymentPlanSelector from '$lib/components/public/PaymentPlanSelector.svelte';
	import Seo from '$lib/components/public/Seo.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	type Values = Record<string, string | boolean>;
	const prev = $derived<Values>((form?.values as Values) ?? {});
	const errors = $derived<Record<string, string>>((form?.errors as Record<string, string>) ?? {});

	// svelte-ignore state_referenced_locally
	let selected = $state<string | undefined>(data.selected);
	let country = $state('BE');
	let isBusiness = $state(false);
	let vatNumber = $state('');
	let sending = $state(false);

	$effect(() => {
		if (form?.values) {
			const v = form.values as Values;
			if (typeof v.plan === 'string' && v.plan) selected = v.plan;
			if (typeof v.billingCountry === 'string') country = v.billingCountry;
			isBusiness = v.isBusiness === true;
			vatNumber = String(v.vatNumber ?? '');
		}
	});

	const plan = $derived(data.plans.find((p) => p.id === selected) ?? data.plans[0]);
	// Mirrors the server rule: reverse charge for EU businesses outside Belgium with a VAT number.
	const vatRate = $derived(isBusiness && vatNumber.trim() && country !== 'BE' ? 0 : data.product.vatRate);
	const user = $derived(data.user);
	const loginHref = $derived(`/login?next=${encodeURIComponent(`/checkout?plan=${selected ?? ''}`)}`);
</script>

<Seo title="Inschrijven · The Paid Creator Academy" noindex />

<Section density="sm" class="pt-16 sm:pt-24" animate={false}>
	<Container>
		<p class="type-eyebrow text-bordeaux">— Inschrijven —</p>
		<h1 class="type-h1 mt-6 max-w-[16ch]">Fijn dat je <span class="accent-roman">begint</span>.</h1>
		<p class="type-epigraph mt-5 max-w-xl text-ink">Nog een paar gegevens, dan ga je naar de beveiligde betaalpagina. Je ziet altijd het totaal.</p>

		{#if data.alreadyEnrolled}
			<div class="mt-12 max-w-2xl border-l border-bordeaux bg-ivoire p-8">
				<p class="font-display text-2xl text-bordeaux italic">Je hebt al toegang tot de cursus.</p>
				<p class="mt-3"><Link href="/learn">Ga verder waar je gebleven was</Link></p>
			</div>
		{:else}
			{#if data.failed}
				<p class="mt-10 flex max-w-2xl gap-3 border-l border-bordeaux bg-ivoire px-6 py-4 text-ui" role="alert">
					<span class="text-bordeaux" aria-hidden="true">◆</span>
					Je betaling is niet gelukt en er is niets aangerekend. Je kan het rustig opnieuw proberen.
				</p>
			{/if}

			<form
				method="POST"
				novalidate
				class="mt-14 grid gap-14 lg:grid-cols-12"
				use:enhance={() => {
					sending = true;
					return async ({ update }) => {
						await update({ reset: false });
						sending = false;
					};
				}}
			>
				<div class="flex flex-col gap-12 lg:col-span-7">
					{#if errors._}<p class="text-small text-bordeaux" role="alert">◆ {errors._}</p>{/if}

					<section aria-labelledby="h-plan">
						<h2 id="h-plan" class="type-h3 italic">I · Je betaalplan</h2>
						<PaymentPlanSelector plans={data.plans} bind:selected class="mt-6" />
						{#if errors.plan}<p class="mt-2 text-small text-bordeaux">◆ {errors.plan}</p>{/if}
					</section>

					<section aria-labelledby="h-you" class="flex flex-col gap-6">
						<h2 id="h-you" class="type-h3 italic">II · Over jou</h2>
						{#if user}
							<p class="text-ui">
								Je bent ingelogd als <strong class="font-medium">{user.name}</strong> ({user.email}).
							</p>
							<input type="hidden" name="name" value={user.name} />
							<input type="hidden" name="email" value={user.email} />
						{:else}
							<Field label="Je naam" for="name" error={errors.name}>
								<Input id="name" name="name" autocomplete="name" value={String(prev.name ?? '')} aria-invalid={!!errors.name} />
							</Field>
							<Field label="E-mailadres" for="email" error={errors.email}>
								<Input id="email" name="email" type="email" autocomplete="email" value={String(prev.email ?? '')} aria-invalid={!!errors.email} />
							</Field>
							{#if form && 'needsLogin' in form && form.needsLogin}
								<p class="-mt-3 text-ui"><Link href={loginHref}>Log in en ga verder</Link></p>
							{/if}
							<Field label="Kies een wachtwoord" for="password" error={errors.password} hint="Minstens 8 tekens. Hiermee log je in op je leeromgeving.">
								<Input id="password" name="password" type="password" autocomplete="new-password" aria-invalid={!!errors.password} />
							</Field>
							<p class="-mt-2 text-small text-ink-soft">Al een account? <Link href={loginHref}>Log in</Link></p>
						{/if}
					</section>

					<section aria-labelledby="h-bill" class="flex flex-col gap-6">
						<h2 id="h-bill" class="type-h3 italic">III · Facturatie</h2>
						<Field label="Land" for="billingCountry" error={errors.billingCountry}>
							<Select id="billingCountry" name="billingCountry" options={data.countries} bind:value={country} />
						</Field>
						<Checkbox name="isBusiness" bind:checked={isBusiness}>Ik koop als bedrijf (factuur op bedrijfsnaam)</Checkbox>
						{#if isBusiness}
							<Field label="Bedrijfsnaam" for="companyName" error={errors.companyName}>
								<Input id="companyName" name="companyName" autocomplete="organization" value={String(prev.companyName ?? '')} aria-invalid={!!errors.companyName} />
							</Field>
							<Field
								label="Btw-nummer"
								for="vatNumber"
								optional
								error={errors.vatNumber}
								hint={country === 'BE' ? 'Belgische bedrijven betalen 21% btw.' : 'Met een geldig btw-nummer buiten België wordt de btw verlegd.'}
							>
								<Input id="vatNumber" name="vatNumber" bind:value={vatNumber} placeholder="BE0123456789" aria-invalid={!!errors.vatNumber} />
							</Field>
						{/if}
					</section>

					<section aria-labelledby="h-terms" class="flex flex-col gap-4 border-t border-line pt-8">
						<h2 id="h-terms" class="sr-only">Voorwaarden</h2>
						<Checkbox name="terms" checked={prev.terms === true} aria-invalid={!!errors.terms}>
							Ik heb de <Link href="/algemene-voorwaarden">algemene voorwaarden</Link> en het <Link href="/privacy">privacybeleid</Link> gelezen.
						</Checkbox>
						{#if errors.terms}<p class="-mt-2 ml-8 text-small text-bordeaux">◆ {errors.terms}</p>{/if}
						<Checkbox name="waiver" checked={prev.waiver === true} aria-invalid={!!errors.waiver}>
							Ik wil meteen toegang tot de digitale inhoud en weet dat ik daardoor mijn wettelijk herroepingsrecht van 14 dagen verlies. De vrijwillige terugbetaling binnen 48 uur blijft gelden.
						</Checkbox>
						{#if errors.waiver}<p class="-mt-2 ml-8 text-small text-bordeaux">◆ {errors.waiver}</p>{/if}
					</section>

					<div class="flex flex-col items-start gap-3">
						<Button type="submit" size="lg" loading={sending}>Verder naar betalen</Button>
						<p class="text-small text-ink-soft">Bancontact, kaart of iDEAL. Je betaalt op een beveiligde pagina.</p>
					</div>
				</div>

				<aside class="lg:col-span-4 lg:col-start-9">
					<div class="lg:sticky lg:top-28">
						{#if plan}
							<CheckoutSummary productTitle={data.product.title} instalments={plan.instalments} amountCents={plan.amountCents} {vatRate} />
						{/if}
					</div>
				</aside>
			</form>
		{/if}
	</Container>
</Section>
