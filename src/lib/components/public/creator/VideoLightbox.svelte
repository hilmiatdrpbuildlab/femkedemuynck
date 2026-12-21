<!--
	Video lightbox: native <dialog> (Esc and focus trap for free), Hemel stripes behind a
	rounded player. Opened only by a click on a poster; plays with sound and controls.
-->
<script lang="ts">
	import { lightbox } from './lightbox.svelte';

	let el: HTMLDialogElement | undefined = $state();
	const item = $derived(lightbox.item);

	$effect(() => {
		if (!el) return;
		if (item && !el.open) el.showModal();
		if (!item && el.open) el.close();
	});
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={el}
	onclose={() => (lightbox.item = null)}
	onclick={(e) => e.target === el && el?.close()}
	aria-label={item?.title ?? 'Video'}
	class="m-auto max-h-[96dvh] w-[min(420px,92vw)] overflow-visible bg-transparent p-0 backdrop:bg-espresso/75"
>
	{#if item}
		<div class="flex flex-col items-center gap-4">
			<div class="stripes-hemel-wide w-full rounded-lg p-3">
				<!-- svelte-ignore a11y_media_has_caption -->
				<video src={item.videoUrl} poster={item.poster} controls autoplay playsinline class="mx-auto block aspect-[9/16] max-h-[74dvh] w-auto max-w-full rounded-md bg-espresso object-contain"></video>
			</div>
			<div class="flex w-full flex-wrap items-center justify-between gap-3 text-paper">
				<p class="font-display text-2xl italic">
					{item.title}{#if item.views}<span class="ml-3 text-hemel">{item.views}</span>{/if}
				</p>
				<div class="flex gap-2">
					{#if item.link}
						<a
							href={item.link}
							target="_blank"
							rel="noopener"
							class="inline-flex h-10 items-center rounded-full border border-paper px-5 text-[0.6875rem] tracking-[0.2em] text-paper uppercase transition-colors hover:bg-paper hover:text-bordeaux"
							>{item.linkLabel || 'Bekijk op het platform'} ↗</a
						>
					{/if}
					<button type="button" class="inline-flex h-10 cursor-pointer items-center rounded-full bg-paper px-5 text-[0.6875rem] tracking-[0.2em] text-bordeaux uppercase" onclick={() => el?.close()}>Sluiten</button>
				</div>
			</div>
		</div>
	{/if}
</dialog>
