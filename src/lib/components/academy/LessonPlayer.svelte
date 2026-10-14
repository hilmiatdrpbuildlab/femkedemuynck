<!--
	LessonPlayer: 16:9 in a 1px hairline frame, minimal controls, speed and captions.
	Production: Cloudflare Stream with a signed, short-lived token (HLS, adaptive bitrate).
	Demo: a simulated playhead over a Hemel-striped poster, so resume, progress and
	"mark as done" work end to end without a video host. Position is saved every few seconds.
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Icon } from '$lib/components/ui';
	import { formatDuration } from '$lib/utils';

	let {
		lessonId,
		title,
		durationS,
		startAt = 0,
		captions = [],
		onprogress,
		onended
	}: {
		lessonId: string;
		title: string;
		durationS: number;
		startAt?: number;
		captions?: string[];
		onprogress?: (positionS: number) => void;
		onended?: () => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	let position = $state(startAt >= durationS ? 0 : startAt);
	let playing = $state(false);
	let speed = $state(1);
	let showCaptions = $state(true);
	let timer: ReturnType<typeof setInterval> | undefined;
	let lastSaved = 0;

	const pct = $derived((position / durationS) * 100);
	const caption = $derived(captions.length ? captions[Math.min(captions.length - 1, Math.floor((position / durationS) * captions.length))] : '');

	function tick() {
		position = Math.min(durationS, position + 0.25 * speed);
		if (Math.abs(position - lastSaved) >= 5) save();
		if (position >= durationS) {
			pause();
			save();
			onended?.();
		}
	}
	function play() {
		if (position >= durationS) position = 0;
		playing = true;
		clearInterval(timer);
		timer = setInterval(tick, 250);
	}
	function pause() {
		playing = false;
		clearInterval(timer);
		save();
	}
	function save() {
		lastSaved = position;
		onprogress?.(position);
	}
	function seek(e: Event) {
		position = Number((e.currentTarget as HTMLInputElement).value);
		save();
	}
	function onkey(e: KeyboardEvent) {
		if (e.key === ' ' || e.key === 'k') {
			e.preventDefault();
			playing ? pause() : play();
		}
		if (e.key === 'ArrowRight') position = Math.min(durationS, position + 10);
		if (e.key === 'ArrowLeft') position = Math.max(0, position - 10);
	}

	onDestroy(() => clearInterval(timer));
</script>

<div class="border border-line bg-paper" data-lesson={lessonId}>
	<div
		class="stripes-hemel-diagonal relative flex aspect-video cursor-pointer items-center justify-center overflow-hidden"
		role="button"
		aria-label="{playing ? 'Pauzeer' : 'Speel'}: {title}"
		tabindex="0"
		onkeydown={onkey}
		onclick={() => (playing ? pause() : play())}
	>
		<div class="pointer-events-none flex flex-col items-center gap-4 text-center">
			<span class="flex size-16 items-center justify-center rounded-full bg-paper/90 text-bordeaux ring-1 ring-bordeaux sm:size-20">
				<Icon name={playing ? 'pause' : 'play'} size={26} />
			</span>
			<span class="type-eyebrow bg-ivoire px-2.5 py-1 text-bordeaux">Demo-video · {formatDuration(durationS)}</span>
		</div>
		{#if showCaptions && caption && position > 0}
			<p class="absolute inset-x-6 bottom-5 mx-auto max-w-2xl bg-espresso/80 px-3 py-1.5 text-center text-ui text-paper">{caption}</p>
		{/if}
	</div>

	<div class="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3">
		<button type="button" class="cursor-pointer text-bordeaux" aria-label={playing ? 'Pauzeren' : 'Afspelen'} onclick={() => (playing ? pause() : play())}>
			<Icon name={playing ? 'pause' : 'play'} size={18} />
		</button>
		<span class="tabular text-caption text-ink-soft">{formatDuration(position)} / {formatDuration(durationS)}</span>
		<label class="flex min-w-32 flex-1 items-center">
			<span class="sr-only">Positie in de video</span>
			<input
				type="range"
				min="0"
				max={durationS}
				step="1"
				value={position}
				oninput={seek}
				class="fdm-range w-full cursor-pointer"
				style="--pct:{pct}%"
			/>
		</label>
		<label class="flex items-center gap-1.5">
			<span class="sr-only">Snelheid</span>
			<select bind:value={speed} class="cursor-pointer bg-transparent text-caption text-bordeaux">
				{#each [0.75, 1, 1.25, 1.5, 2] as s (s)}<option value={s}>{s}×</option>{/each}
			</select>
		</label>
		<button
			type="button"
			class="cursor-pointer {showCaptions ? 'text-bordeaux' : 'text-ink-soft'}"
			aria-pressed={showCaptions}
			aria-label="Ondertitels"
			onclick={() => (showCaptions = !showCaptions)}
		>
			<Icon name="captions" size={18} />
		</button>
	</div>
</div>

<style>
	.fdm-range {
		appearance: none;
		height: 12px;
		background: linear-gradient(var(--color-bordeaux), var(--color-bordeaux)) 0 50% / var(--pct) 1px no-repeat,
			linear-gradient(var(--color-line-soft), var(--color-line-soft)) 0 50% / 100% 1px no-repeat;
	}
	.fdm-range::-webkit-slider-thumb {
		appearance: none;
		width: 9px;
		height: 9px;
		background: var(--color-bordeaux);
		transform: rotate(45deg);
	}
	.fdm-range::-moz-range-thumb {
		width: 9px;
		height: 9px;
		border: 0;
		border-radius: 0;
		background: var(--color-bordeaux);
		transform: rotate(45deg);
	}
</style>
