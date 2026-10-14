<!--
	StickyBuyBar: mobile only, appears once the offer has scrolled away.
	Paper bar with a top hairline, price + secondary button. Never a countdown, never "3 spots left".
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Button } from '$lib/components/ui';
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
	class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-gutter py-3 transition-[translate,opacity] duration-400 ease-quiet lg:hidden"
	class:translate-y-full={!visible}
	class:opacity-0={!visible}
	aria-hidden={!visible}
	inert={!visible}
>
	<div class="flex items-center justify-between gap-4">
		<div>
			<p class="type-eyebrow text-bordeaux">The Paid Creator Academy</p>
			<p class="font-display text-xl text-bordeaux italic">
				{cheapest.amount}<span class="ml-2 font-sans text-caption text-ink-soft not-italic">of in termijnen · excl. btw</span>
			</p>
		</div>
		<Button href="/checkout?plan={cheapest.id}" variant="secondary" size="sm">Schrijf je in</Button>
	</div>
</div>
