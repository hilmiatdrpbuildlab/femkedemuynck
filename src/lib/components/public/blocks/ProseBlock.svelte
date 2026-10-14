<!-- Prose on an editorial grid: text in 7 of 12 columns, offset; never wider than 36rem. -->
<script lang="ts">
	import { Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { Heading, Prose } from '$lib/components/editorial';
	import { cn } from '$lib/utils';
	import { bool, str, type BlockProps } from './types';

	let { props, index }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'paper') as Surface);
	const center = $derived(str(props.align) === 'center');
	const inverse = $derived(surface === 'bordeaux');
</script>

<Section {surface} density="sm">
	<Container>
		<div class={cn('grid gap-8 lg:grid-cols-12', center && 'justify-items-center text-center')}>
			{#if str(props.eyebrow) || str(props.title)}
				<div class={cn(center ? 'lg:col-span-12' : 'lg:col-span-4')}>
					{#if str(props.eyebrow)}
						<p class={cn('type-eyebrow', inverse ? 'text-ivoire' : 'text-bordeaux')}>{str(props.eyebrow)}</p>
					{/if}
					{#if str(props.title)}
						<Heading text={str(props.title)} as={index === 0 ? 'h1' : 'h2'} class={cn('mt-4', inverse && 'text-ivoire!')} />
					{/if}
				</div>
			{/if}
			<div class={cn(center ? 'lg:col-span-12' : str(props.eyebrow) || str(props.title) ? 'lg:col-span-7 lg:col-start-6' : 'lg:col-span-7 lg:col-start-4')}>
				<Prose text={str(props.body)} dropCap={bool(props.dropCap)} tone={inverse ? 'inverse' : 'ink'} class={center ? 'mx-auto' : ''} />
			</div>
		</div>
	</Container>
</Section>
