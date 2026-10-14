<!-- Inline newsletter sign-up (double opt-in). Never a pop-up. Posts to /nieuwsbrief. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button, Input } from '$lib/components/ui';
	import { cn } from '$lib/utils';

	let {
		underline = false,
		tone = 'ink',
		class: klass = ''
	}: { underline?: boolean; tone?: 'ink' | 'inverse'; class?: string } = $props();

	let phase = $state<'idle' | 'sending' | 'done' | 'error'>('idle');
	let message = $state('');
	const uid = $props.id();
</script>

{#if phase === 'done'}
	<p class={cn('font-display text-xl italic', tone === 'inverse' ? 'text-ivoire' : 'text-bordeaux', klass)} role="status">{message}</p>
{:else}
	<form
		method="POST"
		action="/nieuwsbrief"
		class={cn('flex flex-col gap-3', underline ? 'sm:flex-row sm:items-end' : 'sm:flex-row', klass)}
		use:enhance={() => {
			phase = 'sending';
			return async ({ result }) => {
				if (result.type === 'success') {
					phase = 'done';
					message = String(result.data?.message ?? 'Bijna klaar. Bevestig je inschrijving via de e-mail die je kreeg.');
				} else {
					phase = 'error';
					message = result.type === 'failure' ? String(result.data?.message ?? '') : 'Er ging iets mis. Probeer het zo nog eens.';
				}
			};
		}}
	>
		<label for="nl-{uid}" class="sr-only">E-mailadres</label>
		<Input
			id="nl-{uid}"
			name="email"
			type="email"
			required
			autocomplete="email"
			placeholder="jouw@e-mailadres.be"
			{underline}
			class={underline ? 'sm:flex-1' : 'sm:max-w-sm'}
			aria-invalid={phase === 'error'}
		/>
		<input type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />
		<Button type="submit" variant={underline ? 'quiet' : tone === 'inverse' ? 'inverse' : 'secondary'} loading={phase === 'sending'} class={underline ? 'mb-2 shrink-0' : ''}>
			Schrijf je in
		</Button>
	</form>
	{#if phase === 'error' && message}
		<p class="mt-2 flex gap-2 text-small text-bordeaux" role="alert"><span aria-hidden="true">◆</span>{message}</p>
	{/if}
{/if}
