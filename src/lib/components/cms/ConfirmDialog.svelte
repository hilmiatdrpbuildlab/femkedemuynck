<!--
	ConfirmDialog: a plain sentence naming the item. For high-impact actions, typing a word to confirm.
	Bordeaux text, no red siren. Submits a real form (works with use:enhance on the caller's side).
-->
<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '$app/forms';
	import { Button, Dialog, Input } from '$lib/components/ui';

	let {
		open = $bindable(false),
		title,
		message,
		action,
		confirmLabel = 'Bevestig',
		typeToConfirm,
		fields = {},
		onresult
	}: {
		open?: boolean;
		title: string;
		message: string;
		action: string;
		confirmLabel?: string;
		typeToConfirm?: string;
		fields?: Record<string, string>;
		onresult?: (ok: boolean, message?: string) => void;
	} = $props();

	let typed = $state('');
	let busy = $state(false);
	const ready = $derived(!typeToConfirm || typed.trim().toLowerCase() === typeToConfirm.toLowerCase());

	const submit: SubmitFunction = () => {
		busy = true;
		return async ({ result, update }) => {
			busy = false;
			open = false;
			typed = '';
			const ok = result.type === 'success' || result.type === 'redirect';
			const msg = result.type === 'success' || result.type === 'failure' ? (result.data?.message as string | undefined) : undefined;
			onresult?.(ok, msg);
			await update();
		};
	};
</script>

<Dialog bind:open {title}>
	<form method="POST" {action} use:enhance={submit} class="flex flex-col gap-6">
		{#each Object.entries(fields) as [k, v] (k)}<input type="hidden" name={k} value={v} />{/each}
		<p class="text-body text-espresso">{message}</p>
		{#if typeToConfirm}
			<label class="flex flex-col gap-2">
				<span class="type-eyebrow text-bordeaux">Typ “{typeToConfirm}” om te bevestigen</span>
				<Input bind:value={typed} autocomplete="off" />
			</label>
		{/if}
		<div class="flex flex-wrap justify-end gap-3">
			<Button variant="quiet" onclick={() => (open = false)}>Annuleren</Button>
			<Button type="submit" variant="secondary" disabled={!ready} loading={busy}>{confirmLabel}</Button>
		</div>
	</form>
</Dialog>
