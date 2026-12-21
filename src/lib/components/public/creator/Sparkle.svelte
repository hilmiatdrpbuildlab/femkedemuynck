<!-- Four-point star. Decorative; twinkles slowly unless reduced motion is on. -->
<script lang="ts">
	import { cn } from '$lib/utils';
	let { size = 24, outline = false, delay = 0, class: klass = '' }: { size?: number; outline?: boolean; delay?: number; class?: string } = $props();
</script>

<svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" class={cn('animate-twinkle', klass)} style="animation-delay: {delay}s">
	<path
		d="M12 1 L13.6 10.4 L23 12 L13.6 13.6 L12 23 L10.4 13.6 L1 12 L10.4 10.4 Z"
		fill={outline ? 'var(--color-paper)' : 'var(--color-bordeaux)'}
		stroke="var(--color-bordeaux)"
		stroke-width={outline ? 0.8 : 0}
	/>
</svg>
