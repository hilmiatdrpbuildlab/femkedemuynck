<!--
	StickyBuyBar: mobile only, appears once the offer has scrolled away.
	Her .mbar: Paper bar with a top hairline, italic price + small primary button. Never a countdown, never "3 spots left".
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui';
	import { ACADEMY_CHECKOUT_URL } from '$lib/academy';
	import type { PlanOption } from '$lib/blocks/context';

	let { plans }: { plans: PlanOption[] } = $props();
	let visible = $state(false);
	const cheapest = $derived(plans[0]);

	onMount(() => {
		const offer = document.querySelector('[data-offer]');
		if (!offer) return;
		const io = new IntersectionObserver(([e]) => {
			// show after the reader has passed the offer (it is above the viewport)
			visible = !e.isIntersecting && e.boundingClientRect.top < 0;
		});
		io.observe(offer);
		return () => io.disconnect();
	});
</script>

<div
	class="fixed inset-x-0 bottom-0 z-30 border-t border-line-soft bg-paper px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] transition-[translate,opacity] duration-[450ms] ease-quiet md:hidden"
	class:translate-y-[110%]={!visible}
	class:opacity-0={!visible}
	aria-hidden={!visible}
	inert={!visible}
>
	<div class="flex items-center justify-between gap-3">
		<div>
			<p class="font-display text-[21px] leading-none font-medium text-bordeaux italic tabular">{cheapest.amount}</p>
			<p class="mt-1 font-sans text-[10px] tracking-[0.18em] text-ink-soft uppercase">Of in termijnen · excl. btw</p>
		</div>
		<Button href={ACADEMY_CHECKOUT_URL} size="sm" class="px-5 py-3.5">Ik doe mee</Button>
	</div>
</div>
