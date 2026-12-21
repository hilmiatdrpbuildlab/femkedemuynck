<!--
	PaymentPlanSelector: radio cards in a row. Each shows the instalment AND the total
	(€997 / €1.050 / €1.080). Transparency is the brand voice.
-->
<script lang="ts">
	import type { PlanOption } from '$lib/blocks/context';
	import { cn } from '$lib/utils';

	let {
		plans,
		selected = $bindable(),
		name = 'plan',
		tone = 'paper',
		class: klass = ''
	}: { plans: PlanOption[]; selected?: string; name?: string; tone?: 'paper' | 'bordeaux'; class?: string } = $props();

	const inverse = $derived(tone === 'bordeaux');
</script>

<fieldset class={cn('grid gap-3 sm:grid-cols-3', klass)}>
	<legend class={cn('type-eyebrow mb-4', inverse ? 'text-paper/85' : 'text-bordeaux')}>Kies hoe je betaalt</legend>
	{#each plans as plan (plan.id)}
		{@const active = selected === plan.id}
		<label
			class={cn(
				'rounded-md relative flex cursor-pointer flex-col gap-1 border px-5 py-5 transition-colors duration-400 ease-quiet',
				inverse
					? active
						? 'border-paper bg-ivoire text-bordeaux'
						: 'border-paper/40 text-paper hover:border-paper'
					: active
						? 'border-bordeaux bg-wash'
						: 'border-line-soft hover:border-bordeaux'
			)}
		>
			<input type="radio" {name} value={plan.id} bind:group={selected} class="peer sr-only" />
			<span class="type-eyebrow flex items-center gap-2">
				<span aria-hidden="true">{active ? '◆' : '◇'}</span>{plan.label}
			</span>
			<span class={cn('mt-2 font-display text-[2rem] leading-none font-light italic', !inverse && 'text-bordeaux')}>
				{plan.instalments > 1 ? `${plan.instalments} × ${plan.amount}` : plan.amount}
			</span>
			<span class={cn('tabular text-small', inverse && !active ? 'text-paper/80' : 'text-ink-soft', inverse && active && 'text-bordeaux/80')}>
				Totaal {plan.total} · excl. btw
			</span>
			<span class="pointer-events-none absolute inset-0 peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-current" aria-hidden="true"></span>
		</label>
	{/each}
</fieldset>
