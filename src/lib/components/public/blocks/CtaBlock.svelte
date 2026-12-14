<!-- CTA after her closing sections: eyebrow, big H2 with script accent, 17.5px text, one button. On Bordeaux: Rose eyebrow, Paper text, a Paper pill. -->
<script lang="ts">
	import { Button, Container, Section } from '$lib/components/ui';
	import type { Surface } from '$lib/components/ui/section/Section.svelte';
	import { Heading } from '$lib/components/editorial';
	import { cn } from '$lib/utils';
	import { inline } from '$lib/utils/inline';
	import { str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const surface = $derived((str(props.surface) || 'sky') as Surface);
	const inverse = $derived(surface === 'bordeaux');
	const pca = $derived(str(props.logo) === 'pca');
</script>

<Section {surface}>
	<Container>
		<div class={cn('grid items-center gap-12', pca && 'lg:grid-cols-[1.2fr_1fr]')}>
			<div>
				{#if str(props.eyebrow)}<p class={cn('type-eyebrow', inverse ? 'text-rose' : 'text-bordeaux')}>{str(props.eyebrow)}</p>{/if}
				<Heading text={str(props.title)} class={cn('mt-4 max-w-[18ch]', inverse && 'text-paper!')} />
				{#if str(props.body)}
					<p class={cn('mt-5 max-w-[50ch] text-[17.5px] leading-[1.65]', inverse ? 'text-paper/90' : 'text-ink-soft')}>{@html inline(str(props.body))}</p>
				{/if}
				{#if str(props.label)}
					<div class="mt-8">
						<Button href={str(props.href) || '#'} variant={inverse ? 'inverse' : 'primary'}>{str(props.label)}</Button>
					</div>
				{/if}
			</div>
			{#if pca}
				<div class="flex justify-center lg:justify-end">
					<img
						src={inverse ? '/brand/pca-logo-primary-ivoire.svg' : '/brand/pca-logo-primary-bordeaux.svg'}
						alt="The Paid Creator Academy"
						class="w-[min(100%,26rem)]"
						width="712"
						height="445"
						loading="lazy"
					/>
				</div>
			{/if}
		</div>
	</Container>
</Section>
