<!-- FeedGrid: an Instagram-style profile head (avatar, numbers, bio, follow pill) over a 3-column feed. -->
<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { imageUrl, list, pairs, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const avatar = $derived(imageUrl(ctx, props.avatar));
	const images = $derived(list<{ image: string }>(props.images).map((i) => imageUrl(ctx, i.image)).filter(Boolean));
</script>

<section class="pb-section-sm">
	<Container size="prose" class="max-w-2xl">
		<div class="rounded-lg border border-bordeaux bg-paper p-5 sm:p-7">
			<div class="flex items-center gap-5">
				<span class="size-20 flex-none overflow-hidden rounded-full border-2 border-bordeaux p-0.5">
					{#if avatar}<img src={avatar} alt="" class="h-full w-full rounded-full object-cover" />{:else}<span class="block h-full w-full rounded-full bg-hemel"></span>{/if}
				</span>
				<dl class="flex flex-1 justify-around text-center">
					{#each pairs(props.stats) as [value, label], i (i)}
						<div class="flex flex-col-reverse">
							<dt class="text-[0.625rem] tracking-[0.16em] text-ink-soft uppercase">{label}</dt>
							<dd class="font-display text-2xl text-bordeaux italic">{value}</dd>
						</div>
					{/each}
				</dl>
			</div>
			<p class="mt-4 font-medium">{str(props.name)}</p>
			{#if str(props.bio)}<p class="text-sm text-ink-soft">{str(props.bio)}</p>{/if}
			{#if str(props.handle)}
				<a
					href={str(props.href) || undefined}
					target="_blank"
					rel="noopener"
					class="mt-4 flex min-h-10 items-center justify-center rounded-full bg-bordeaux text-[0.6875rem] tracking-[0.2em] text-paper uppercase transition-colors duration-400 hover:bg-bordeaux-deep"
					>{str(props.handle)}</a
				>
			{/if}
			<ul class="mt-5 grid grid-cols-3 gap-1">
				{#each images as src, i (i)}
					<li class="aspect-[4/5] overflow-hidden rounded-[4px] bg-ivoire"><img {src} alt="" loading="lazy" class="h-full w-full object-cover" /></li>
				{/each}
			</ul>
		</div>
	</Container>
</section>
