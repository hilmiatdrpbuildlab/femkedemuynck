<!-- CompletionMoment: a Stamp and one sentence. No confetti, no badges. -->
<script lang="ts">
	import { Stamp } from '$lib/components/ui';
	import { roman } from '$lib/utils';

	let { position, finished = false }: { position: number; finished?: boolean } = $props();
</script>

<div class="flex flex-col items-center gap-5 border-y border-line bg-ivoire px-6 py-10 text-center" role="status">
	<Stamp ring={`MODULE ${roman(position)} · AFGEROND · MMXXVI · `} monogram="FdM" script={false} size={112} label="Module afgerond" />
	<p class="font-display text-[1.75rem] leading-snug text-bordeaux italic">
		{#if finished}Je hebt de hele cursus afgerond. Neem even de tijd: dit is jouw werk.{:else}Module {position} is af. Neem gerust een pauze.{/if}
	</p>
</div>
