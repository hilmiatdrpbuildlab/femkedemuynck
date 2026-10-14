<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, Container, Field, Input, Section } from '$lib/components/ui';
	import Seo from '$lib/components/public/Seo.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let sending = $state(false);
	let email = $state('');
	let password = $state('');
	const errors = $derived<Record<string, string>>((form?.errors as Record<string, string>) ?? {});
	$effect(() => {
		if (form?.email) email = form.email;
	});

	const roleLabel: Record<string, string> = { admin: 'Femke · beheer', editor: 'Redactie', student: 'Student' };
</script>

<Seo title="Inloggen · Femke De Muynck" noindex />

<Section density="sm" class="pt-20 sm:pt-28" animate={false}>
	<Container>
		<div class="grid gap-16 lg:grid-cols-12">
			<div class="lg:col-span-5">
				<p class="type-eyebrow text-bordeaux">— Welkom terug —</p>
				<h1 class="type-h1 mt-6">Begin waar je <span class="accent-roman">was</span>.</h1>
				<p class="type-epigraph mt-6 max-w-sm text-ink">Log in om verder te gaan met je cursus. Er is geen haast.</p>

				<form
					method="POST"
					class="mt-12 flex max-w-md flex-col gap-6"
					use:enhance={() => {
						sending = true;
						return async ({ update }) => {
							await update({ reset: false });
							sending = false;
						};
					}}
				>
					{#if errors._}<p class="flex gap-2 text-small text-bordeaux" role="alert"><span aria-hidden="true">◆</span>{errors._}</p>{/if}
					<Field label="E-mailadres" for="email" error={errors.email}>
						<Input id="email" name="email" type="email" autocomplete="email" bind:value={email} aria-invalid={!!errors.email} required />
					</Field>
					<Field label="Wachtwoord" for="password" error={errors.password}>
						<Input id="password" name="password" type="password" autocomplete="current-password" bind:value={password} aria-invalid={!!errors.password} required />
					</Field>
					<div><Button type="submit" loading={sending}>Inloggen</Button></div>
				</form>
			</div>

			<aside class="lg:col-span-6 lg:col-start-7">
				<div class="bg-ivoire p-8 sm:p-10">
					<p class="type-eyebrow text-bordeaux">Demo-accounts</p>
					<p class="mt-3 text-ui text-espresso">
						Deze demo draait zonder externe diensten. Kies een account om de site, de leeromgeving of het beheer te bekijken.
					</p>
					<ul class="mt-6 border-t border-bordeaux/25">
						{#each data.demoAccounts as acc (acc.email)}
							<li class="flex flex-wrap items-center justify-between gap-3 border-b border-bordeaux/25 py-4">
								<div>
									<p class="font-display text-xl text-bordeaux italic">{roleLabel[acc.role]}</p>
									<p class="tabular text-ui text-espresso">{acc.email} · {acc.password}</p>
								</div>
								<button
									type="button"
									class="type-eyebrow cursor-pointer border-b border-bordeaux pb-0.5 text-bordeaux transition-colors duration-400 hover:border-transparent"
									onclick={() => {
										email = acc.email;
										password = acc.password;
									}}>Gebruik</button
								>
							</li>
						{/each}
					</ul>
				</div>
			</aside>
		</div>
	</Container>
</Section>
