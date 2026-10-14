<!-- ProgressLine: a 1px track with a Bordeaux fill, plus words. No big percentages, no streaks. -->
<script lang="ts">
	import { cn } from '$lib/utils';

	let { done, total, label, class: klass = '' }: { done: number; total: number; label: string; class?: string } = $props();
	const pct = $derived(total ? Math.round((done / total) * 100) : 0);
</script>

<div class={cn('flex flex-col gap-2', klass)}>
	<div
		class="relative h-px w-full bg-line-soft"
		role="progressbar"
		aria-valuemin={0}
		aria-valuemax={total}
		aria-valuenow={done}
		aria-valuetext={label}
	>
		<div class="absolute inset-y-0 left-0 bg-bordeaux transition-[width] duration-700 ease-quiet" style="width:{pct}%"></div>
		<span class="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-bordeaux" style="left:{pct}%" aria-hidden="true"></span>
	</div>
	<p class="type-eyebrow text-ink-soft">{label}</p>
</div>
