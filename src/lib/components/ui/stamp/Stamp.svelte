<!--
	Stamp: circular editorial badge (brand element IX, wax stamp with a double ring).
	The Allura monogram counts as the page's one script moment. If the page already has
	one (a signature), pass script={false} and the monogram is set in DM Sans caps instead.
-->
<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		ring = 'THE PAID CREATOR ACADEMY · MMXXVI · ',
		monogram = 'FdM',
		size = 120,
		label = 'Stempel',
		script = true,
		tone = 'voice',
		class: klass = ''
	}: {
		ring?: string;
		monogram?: string;
		size?: number;
		label?: string;
		script?: boolean;
		tone?: 'voice' | 'inverse';
		class?: string;
	} = $props();

	const uid = $props.id();
</script>

<svg
	viewBox="0 0 120 120"
	width={size}
	height={size}
	role="img"
	aria-label={label}
	class={cn(tone === 'inverse' ? 'text-ivoire' : 'text-bordeaux', klass)}
>
	<defs><path id="ring-{uid}" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
	<circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width="0.75" />
	<circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" stroke-width="0.5" stroke-dasharray="1.5 2" />
	<text class="font-sans" font-size="7.2" letter-spacing="2.4" fill="currentColor">
		<textPath href="#ring-{uid}">{ring}</textPath>
	</text>
	{#if script}
		<text x="60" y="69" text-anchor="middle" class="font-script" font-size="28" fill="currentColor">{monogram}</text>
	{:else}
		<text x="60" y="64" text-anchor="middle" class="font-sans" font-size="11" letter-spacing="3" fill="currentColor"
			>{monogram.toUpperCase()}</text
		>
	{/if}
</svg>
