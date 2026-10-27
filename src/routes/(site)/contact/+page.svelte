<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, Container, Field, Input, Section, Select, Textarea } from '$lib/components/ui';
	import { SectionHeader, StripedFrame } from '$lib/components/editorial';
	import Seo from '$lib/components/public/Seo.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	let sending = $state(false);

	const values = $derived(form && 'values' in form ? form.values : undefined);
	const errors = $derived<Record<string, string>>(form && 'errors' in form ? (form.errors as Record<string, string>) : {});
	const topics = ['Academy', 'Coaching', 'Samenwerking', 'Iets anders'].map((t) => ({ value: t, label: t }));
</script>

<Seo title="Contact · Femke De Muynck" description="Plan een gesprek of stel je vraag. Ik lees elk bericht zelf." />

<Section density="sm" class="pt-20 sm:pt-28" animate={false}>
	<Container>
		<div class="grid gap-16 lg:grid-cols-12">
			<div class="lg:col-span-5">
				<SectionHeader
					mark="§ Contact"
					eyebrow="Plan een gesprek"
					title="Laten we *rustig* kennismaken."
					epigraph="Een vraag over de academy, coaching of een samenwerking? Ik lees elk bericht zelf en antwoord binnen drie werkdagen."
					as="h1"
				/>
				<dl class="mt-10 space-y-5 text-ui">
					<div>
						<dt class="type-eyebrow text-bordeaux">E-mail</dt>
						<dd class="mt-1"><a class="link-quiet" href="mailto:femke@maisonbordeaux.be">femke@maisonbordeaux.be</a></dd>
					</div>
					<div>
						<dt class="type-eyebrow text-bordeaux">Studio</dt>
						<dd class="mt-1">Gent · België · op afspraak</dd>
					</div>
				</dl>
				<StripedFrame src="/images/fdm-studio-flatlay.jpg" alt="Laptop, leesbril en koptelefoon op een travertin tafel: de werkplek van Femke." ratio="4/5" class="mt-12 hidden w-full max-w-xs lg:block" />
			</div>

			<div class="lg:col-span-6 lg:col-start-7">
				{#if form && 'sent' in form && form.sent}
					<div class="border-t border-bordeaux pt-8" role="status">
						<p class="type-eyebrow text-bordeaux">— Verstuurd —</p>
						<h2 class="type-h2 mt-4">Dank je{form.name ? `, ${form.name}` : ''}.</h2>
						<p class="type-epigraph mt-4 text-ink">Je bericht is goed aangekomen. Je hoort van mij binnen drie werkdagen.</p>
					</div>
				{:else}
					<form
						method="POST"
						class="flex flex-col gap-7 border-t border-bordeaux pt-8"
						novalidate
						use:enhance={() => {
							sending = true;
							return async ({ update }) => {
								await update({ reset: false });
								sending = false;
							};
						}}
					>
						{#if errors._}<p class="text-small text-bordeaux" role="alert">◆ {errors._}</p>{/if}
						<Field label="Je naam" for="name" error={errors.name}>
							<Input id="name" name="name" autocomplete="name" value={values?.name ?? ''} aria-invalid={!!errors.name} required />
						</Field>
						<Field label="E-mailadres" for="email" error={errors.email}>
							<Input id="email" name="email" type="email" autocomplete="email" value={values?.email ?? ''} aria-invalid={!!errors.email} required />
						</Field>
						<Field label="Onderwerp" for="topic" error={errors.topic}>
							<Select id="topic" name="topic" options={topics} value={values?.topic || 'Academy'} />
						</Field>
						<Field label="Je bericht" for="message" error={errors.message} hint="Een paar zinnen is genoeg.">
							<Textarea id="message" name="message" rows={6} value={values?.message ?? ''} aria-invalid={!!errors.message} required />
						</Field>
						<input type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
						<div><Button type="submit" loading={sending}>Verstuur je bericht</Button></div>
					</form>
				{/if}
			</div>
		</div>
	</Container>
</Section>
