<script lang="ts">
	import { Container, Stripes } from '$lib/components/ui';
	import { cn } from '$lib/utils';
	import { str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const media = $derived(ctx.media[str(props.mediaId)]);
	const stripes = $derived(str(props.frame) === 'stripes');
</script>

<div class="py-12">
	<Container>
		<figure class="mx-auto max-w-4xl">
			<div class={cn('relative', stripes && 'p-4 sm:p-6', stripes && 'stripes-hemel')}>
				{#if media}
					<img src={media.url} alt={media.alt} width={media.width ?? undefined} height={media.height ?? undefined} class="relative w-full border border-line" loading="lazy" />
				{:else}
					<Stripes tone="hemel-diagonal" class="relative flex aspect-[16/9] items-end justify-center border border-line-soft pb-6">
						<span class="type-eyebrow bg-ivoire px-2.5 py-1 text-bordeaux">Beeld · 16:9</span>
					</Stripes>
				{/if}
			</div>
			{#if str(props.caption)}
				<figcaption class="mt-4 font-display text-lg text-ink-soft italic">{str(props.caption)}</figcaption>
			{/if}
		</figure>
	</Container>
</div>
