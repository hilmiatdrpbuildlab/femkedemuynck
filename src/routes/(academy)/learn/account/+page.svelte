<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, Container, Field, Input, Link, Section, StatusBadge } from '$lib/components/ui';
	import { formatDate } from '$lib/utils';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const err = (which: string) => (form && form.form === which && 'errors' in form ? (form.errors as Record<string, string>) : {});
	const ok = (which: string) => (form && form.form === which && 'ok' in form ? String(form.ok) : '');
</script>

<svelte:head><title>Account · The Paid Creator Academy</title></svelte:head>

<Section density="sm" animate={false} class="pt-14 sm:pt-20">
	<Container>
		<p class="type-eyebrow text-bordeaux">— Account —</p>
		<h1 class="type-h1 mt-5">Je <span class="accent-roman">gegevens</span>.</h1>

		<div class="mt-14 grid gap-16 lg:grid-cols-12">
			<div class="flex flex-col gap-14 lg:col-span-5">
				<form method="POST" action="?/profile" use:enhance={() => async ({ update }) => update({ reset: false })} class="flex flex-col gap-5 border-t border-bordeaux pt-6">
					<h2 class="type-h3 italic">Profiel</h2>
					<Field label="Naam" for="name" error={err('profile').name}>
						<Input id="name" name="name" value={data.user?.name} autocomplete="name" />
					</Field>
					{#if ok('profile')}<p class="text-small text-bordeaux" role="status">◇ {ok('profile')}</p>{/if}
					<div><Button type="submit" variant="secondary" size="sm">Bewaar</Button></div>
				</form>

				<form method="POST" action="?/email" use:enhance class="flex flex-col gap-5 border-t border-bordeaux pt-6">
					<h2 class="type-h3 italic">Login-e-mailadres</h2>
					<Field label="Nieuw e-mailadres" for="email" error={err('email').email} hint="Nu: {data.user?.email}">
						<Input id="email" name="email" type="email" autocomplete="email" />
					</Field>
					<Field label="Bevestig met je wachtwoord" for="email-pw" error={err('email').password}>
						<Input id="email-pw" name="password" type="password" autocomplete="current-password" />
					</Field>
					{#if ok('email')}<p class="text-small text-bordeaux" role="status">◇ {ok('email')}</p>{/if}
					<div><Button type="submit" variant="secondary" size="sm">Wijzig e-mailadres</Button></div>
				</form>

				<form method="POST" action="?/password" use:enhance class="flex flex-col gap-5 border-t border-bordeaux pt-6">
					<h2 class="type-h3 italic">Wachtwoord</h2>
					<Field label="Huidig wachtwoord" for="pw-current" error={err('password').current}>
						<Input id="pw-current" name="current" type="password" autocomplete="current-password" />
					</Field>
					<Field label="Nieuw wachtwoord" for="pw-next" error={err('password').next} hint="Minstens 8 tekens.">
						<Input id="pw-next" name="next" type="password" autocomplete="new-password" />
					</Field>
					{#if ok('password')}<p class="text-small text-bordeaux" role="status">◇ {ok('password')}</p>{/if}
					<div><Button type="submit" variant="secondary" size="sm">Wijzig wachtwoord</Button></div>
				</form>
			</div>

			<div class="lg:col-span-6 lg:col-start-7">
				<div class="border-t border-bordeaux pt-6">
					<h2 class="type-h3 italic">Bestellingen & facturen</h2>
					{#if !data.orders.length}
						<p class="mt-6 font-display text-xl text-ink-soft italic">Nog geen bestellingen. <Link href="/academy">Bekijk de academy</Link></p>
					{/if}
					{#each data.orders as o (o.id)}
						<div class="mt-8">
							<div class="flex flex-wrap items-baseline justify-between gap-3">
								<p class="font-display text-xl text-bordeaux italic">{o.number} · {o.plan}</p>
								<StatusBadge status={o.status} />
							</div>
							<p class="tabular mt-1 text-ui text-ink-soft">{formatDate(o.createdAt)} · betaald {o.paid} van {o.total}</p>
							{#if o.status === 'past_due' && o.graceUntil}
								<p class="mt-3 border-l border-bordeaux bg-ivoire px-4 py-3 text-ui">
									Een termijn kon niet worden geïnd. Je toegang blijft actief tot {formatDate(o.graceUntil)}. In productie werk je hier je betaalgegevens bij.
								</p>
							{/if}
							<table class="tabular mt-4 w-full text-ui">
								<thead>
									<tr class="border-b border-line text-left">
										<th class="type-eyebrow py-2 font-medium text-bordeaux">Termijn</th>
										<th class="type-eyebrow py-2 font-medium text-bordeaux">Datum</th>
										<th class="type-eyebrow py-2 text-right font-medium text-bordeaux">Bedrag</th>
										<th class="py-2"><span class="sr-only">Status</span></th>
										<th class="py-2"><span class="sr-only">Factuur</span></th>
									</tr>
								</thead>
								<tbody>
									{#each o.payments as p (p.id)}
										<tr class="border-b border-line-soft">
											<td class="py-3">{p.sequence}</td>
											<td class="py-3">{formatDate(p.paidAt ?? p.dueAt, 'short')}</td>
											<td class="py-3 text-right">{p.amount}</td>
											<td class="py-3 pl-4"><StatusBadge status={p.status} /></td>
											<td class="py-3 text-right">
												{#if p.invoiceNumber}<Link href="/learn/account/factuur/{p.id}" class="type-eyebrow">Factuur</Link>{/if}
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</Container>
</Section>
