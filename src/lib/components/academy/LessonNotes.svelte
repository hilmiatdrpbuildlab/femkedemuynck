<!-- LessonNotes: ruled-paper textarea (faint Hemel lines). Autosaves silently. Private to the student. -->
<script lang="ts">
	import { formatDate } from '$lib/utils';

	let { lessonId, initial = '', updatedAt = null }: { lessonId: string; initial?: string; updatedAt?: string | null } = $props();

	// svelte-ignore state_referenced_locally
	let body = $state(initial);
	// svelte-ignore state_referenced_locally
	let savedAt = $state<string | null>(updatedAt);
	let status = $state<'idle' | 'saving' | 'saved' | 'error'>('idle');
	let timer: ReturnType<typeof setTimeout> | undefined;

	function schedule() {
		clearTimeout(timer);
		timer = setTimeout(save, 800);
	}
	async function save() {
		status = 'saving';
		try {
			const res = await fetch('/api/notes', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ lessonId, body })
			});
			if (!res.ok) throw new Error();
			savedAt = new Date().toISOString();
			status = 'saved';
		} catch {
			status = 'error';
		}
	}
</script>

<div>
	<div class="flex items-baseline justify-between gap-4">
		<label for="notes-{lessonId}" class="type-eyebrow text-bordeaux">Mijn notities</label>
		<span class="text-caption text-ink-soft" aria-live="polite">
			{#if status === 'saving'}Bewaren…{:else if status === 'error'}◆ Niet bewaard, probeer opnieuw{:else if savedAt}Bewaard · {formatDate(savedAt, 'time')}{:else}Alleen voor jou{/if}
		</span>
	</div>
	<textarea
		id="notes-{lessonId}"
		bind:value={body}
		oninput={schedule}
		rows="8"
		placeholder="Wat neem je mee uit deze les?"
		class="ruled mt-3 w-full resize-y border border-line-soft px-4 py-0 font-sans text-body text-ink focus:border-bordeaux focus:outline-none"
	></textarea>
</div>
