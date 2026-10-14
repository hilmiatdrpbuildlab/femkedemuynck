<!-- BrandStrip: single-colour Espresso at 55% opacity, generous spacing, no carousel. -->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { list, str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
</script>

<div class="border-b border-line-soft bg-paper py-12">
	<Container>
		{#if str(props.label)}<p class="type-eyebrow text-center text-bordeaux">{str(props.label)}</p>{/if}
		<ul class="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-55">
			{#each list<string>(props.brands) as brand, i (i)}
				<li class="font-sans text-lg font-medium tracking-[0.18em] text-espresso uppercase">{brand}</li>
			{/each}
		</ul>
	</Container>
</div>
