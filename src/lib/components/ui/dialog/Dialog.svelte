<!--
	Dialog / Drawer: native <dialog> + showModal() (focus trap and Esc for free).
	Only ever opened by the user. Paper panel, shadow-paper, Espresso/40 backdrop
	(fullscreen = her sales-page menu: the whole viewport in Paper),
	300ms fade + 8px rise.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils';

	let {
		open = $bindable(false),
		title,
		variant = 'dialog',
		side = 'right',
		onclose,
		children,
		footer,
		class: klass = ''
	}: {
		open?: boolean;
		title: string;
		variant?: 'dialog' | 'drawer' | 'fullscreen';
		side?: 'left' | 'right';
		onclose?: () => void;
		children: Snippet;
		footer?: Snippet;
		class?: string;
	} = $props();

	let el: HTMLDialogElement | undefined = $state();

	$effect(() => {
		if (!el) return;
		if (open && !el.open) el.showModal();
		if (!open && el.open) el.close();
	});

	function handleClose() {
		open = false;
		onclose?.();
	}
</script>

<dialog
	bind:this={el}
	onclose={handleClose}
	onclick={(e) => e.target === el && handleClose()}
	aria-label={title}
	class={cn(
		'fdm-dialog m-0 max-h-none max-w-none bg-paper p-0 text-ink shadow-paper backdrop:bg-scrim',
		variant === 'dialog'
			? 'top-1/2 left-1/2 w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2'
			: variant === 'fullscreen'
				? 'inset-0 h-dvh w-screen shadow-none'
				: cn('top-0 h-dvh w-[min(34rem,100vw)]', side === 'right' ? 'right-0 left-auto' : 'left-0'),
		klass
	)}
>
	<div class="flex h-full max-h-[inherit] flex-col">
		<header class="flex items-center justify-between gap-6 border-b border-line-soft px-6 py-5">
			<h2 class="type-h3 italic">{title}</h2>
			<button
				type="button"
				class="type-eyebrow cursor-pointer border-b border-transparent text-bordeaux hover:border-bordeaux"
				onclick={handleClose}>Sluiten</button
			>
		</header>
		<div class="min-h-0 flex-1 overflow-y-auto px-6 py-6">{@render children()}</div>
		{#if footer}<footer class="border-t border-line-soft px-6 py-4">{@render footer()}</footer>{/if}
	</div>
</dialog>

<style>
	.fdm-dialog[open] {
		animation: fdm-rise 300ms var(--ease-quiet);
	}
	.fdm-dialog[open]::backdrop {
		animation: fdm-fade 300ms var(--ease-quiet);
	}
	@keyframes fdm-rise {
		from {
			opacity: 0;
			translate: 0 8px;
		}
	}
	@keyframes fdm-fade {
		from {
			opacity: 0;
		}
	}
</style>
