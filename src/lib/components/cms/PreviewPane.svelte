<!--
	PreviewPane: renders the real public components with draft data, in an iframe at
	phone / tablet / desktop widths. The editor posts its unsaved blocks to the iframe,
	so the preview follows every keystroke.
-->
<script lang="ts">
	import { Icon } from '$lib/components/ui';
	import type { Block } from '$lib/types';
	import { cn } from '$lib/utils';

	let { blocks, src = '/preview' }: { blocks: Block[]; src?: string } = $props();

	let frame: HTMLIFrameElement | undefined = $state();
	let device = $state<'phone' | 'tablet' | 'desktop'>('desktop');
	let ready = $state(false);
	const widths = { phone: 390, tablet: 820, desktop: 1280 };
	let host: HTMLDivElement | undefined = $state();
	let hostWidth = $state(800);
	const scale = $derived(Math.min(1, hostWidth / widths[device]));

	function push() {
		frame?.contentWindow?.postMessage({ type: 'fdm-preview', blocks: $state.snapshot(blocks) }, location.origin);
	}

	$effect(() => {
		void JSON.stringify(blocks);
		if (!ready) return;
		const t = setTimeout(push, 150);
		return () => clearTimeout(t);
	});

	$effect(() => {
		const onMessage = (e: MessageEvent) => {
			if (e.origin === location.origin && e.data?.type === 'fdm-preview-ready') {
				ready = true;
				push();
			}
		};
		window.addEventListener('message', onMessage);
		return () => window.removeEventListener('message', onMessage);
	});
</script>

<div class="flex h-full flex-col border border-line-soft bg-wash">
	<div class="flex items-center justify-between border-b border-line-soft bg-paper px-3 py-2">
		<p class="type-eyebrow text-bordeaux">Voorbeeld</p>
		<div class="flex gap-1" role="group" aria-label="Schermbreedte">
			{#each [['phone', 'Telefoon'], ['tablet', 'Tablet'], ['desktop', 'Desktop']] as [d, label] (d)}
				<button
					type="button"
					class={cn('cursor-pointer p-1.5', device === d ? 'text-bordeaux' : 'text-ink-soft hover:text-bordeaux')}
					aria-pressed={device === d}
					aria-label={label}
					title={label}
					onclick={() => (device = d as typeof device)}
				>
					<Icon name={d === 'phone' ? 'phone' : d === 'tablet' ? 'tablet' : 'monitor'} size={18} />
				</button>
			{/each}
		</div>
	</div>
	<div bind:this={host} bind:clientWidth={hostWidth} class="relative flex-1 overflow-hidden">
		<div
			class="absolute top-0 left-1/2 origin-top bg-paper shadow-paper"
			style="width:{widths[device]}px; height:{100 / scale}%; transform: translateX(-50%) scale({scale});"
		>
			<iframe bind:this={frame} {src} title="Voorbeeld van de pagina" class="size-full border-0"></iframe>
		</div>
	</div>
</div>
