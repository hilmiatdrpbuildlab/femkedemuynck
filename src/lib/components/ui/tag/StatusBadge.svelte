<!--
	Status without new colours: shape + word, colour only as support.
	◇ draft · ◈ scheduled · ◆ published · struck ◇ archived. Same shapes for payments.
-->
<script lang="ts">
	import { cn } from '$lib/utils';

	type Status =
		| 'draft'
		| 'scheduled'
		| 'published'
		| 'archived'
		| 'paid'
		| 'open'
		| 'pending'
		| 'failed'
		| 'refunded'
		| 'active'
		| 'past_due'
		| 'cancelled'
		| 'paused'
		| 'revoked'
		| 'sent'
		| 'confirmed'
		| 'none';

	let { status, class: klass = '' }: { status: Status | string; class?: string } = $props();

	const map: Record<string, { shape: string; label: string; tone: string; struck?: boolean }> = {
		draft: { shape: '◇', label: 'Concept', tone: 'bg-ivoire text-espresso' },
		scheduled: { shape: '◈', label: 'Gepland', tone: 'bg-hemel text-espresso' },
		published: { shape: '◆', label: 'Gepubliceerd', tone: 'text-bordeaux border border-line-soft' },
		archived: { shape: '◇', label: 'Gearchiveerd', tone: 'text-ink-soft border border-line-soft', struck: true },
		paid: { shape: '◆', label: 'Betaald', tone: 'text-bordeaux border border-line-soft' },
		open: { shape: '◇', label: 'Open', tone: 'bg-ivoire text-espresso' },
		pending: { shape: '◈', label: 'In afwachting', tone: 'bg-ivoire text-espresso' },
		failed: { shape: '◆', label: 'Mislukt', tone: 'bg-bordeaux text-ivoire' },
		refunded: { shape: '◇', label: 'Terugbetaald', tone: 'text-ink-soft border border-line-soft', struck: true },
		active: { shape: '◆', label: 'Actief', tone: 'bg-hemel text-espresso' },
		past_due: { shape: '◆', label: 'Achterstallig', tone: 'bg-bordeaux text-ivoire' },
		cancelled: { shape: '◇', label: 'Geannuleerd', tone: 'text-ink-soft border border-line-soft', struck: true },
		paused: { shape: '◈', label: 'Gepauzeerd', tone: 'bg-ivoire text-espresso' },
		revoked: { shape: '◇', label: 'Ingetrokken', tone: 'text-ink-soft border border-line-soft', struck: true },
		sent: { shape: '◆', label: 'Verstuurd', tone: 'bg-hemel text-espresso' },
		confirmed: { shape: '◆', label: 'Bevestigd', tone: 'bg-hemel text-espresso' },
		none: { shape: '◇', label: 'Geen toegang', tone: 'text-ink-soft border border-line-soft' }
	};
	const s = $derived(map[status] ?? { shape: '◇', label: status, tone: 'bg-ivoire text-espresso' });
</script>

<span class={cn('type-eyebrow inline-flex items-center gap-1.5 px-2 py-0.5 whitespace-nowrap tracking-[0.18em]', s.tone, klass)}>
	<span aria-hidden="true" class={cn('text-[0.75rem] tracking-normal', s.struck && 'line-through')}>{s.shape}</span>
	<span class={s.struck ? 'line-through' : ''}>{s.label}</span>
</span>
