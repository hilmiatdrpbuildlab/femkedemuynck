<!--
	LogoMarquee: a Bordeaux band with full-colour logos on Paper tiles, drifting slowly.
	The list is rendered twice for a seamless loop; the copy is hidden from screen readers.
	Reduced motion stops the drift (tokens.css) and the band simply scrolls sideways.
-->
<script lang="ts">
	import { imageUrl, list, str, type BlockProps } from './types';

	let { props, ctx }: BlockProps = $props();
	const logos = $derived(list<{ name: string; logo: string }>(props.logos).map((l) => ({ name: l.name, src: imageUrl(ctx, l.logo) })).filter((l) => l.name));
</script>

{#if logos.length}
	<section class="overflow-x-auto bg-bordeaux py-5 [scrollbar-width:none]" aria-label={str(props.label) || 'Merken'}>
		<div class="flex w-max animate-marquee gap-4.5 hover:[animation-play-state:paused]">
			{#each [0, 1] as copy (copy)}
				<ul class="flex gap-4.5" aria-hidden={copy === 1 ? 'true' : undefined}>
					{#each logos as logo, i (i)}
						<li class="flex h-16 w-38 flex-none items-center justify-center rounded-[14px] bg-paper px-5">
							{#if logo.src}
								<img src={logo.src} alt={copy === 0 ? logo.name : ''} loading="lazy" class="max-h-10.5 max-w-27 object-contain" />
							{:else}
								<span class="text-[0.6875rem] font-medium tracking-[0.18em] text-espresso uppercase">{logo.name}</span>
							{/if}
						</li>
					{/each}
				</ul>
			{/each}
		</div>
	</section>
{/if}
