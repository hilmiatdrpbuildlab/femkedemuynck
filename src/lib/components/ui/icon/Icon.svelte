<!-- Icon: one line-icon set at 1.25px stroke. Deliberately no arrows (brand: "geen pijl-knoppen"). -->
<script lang="ts" module>
	export const icons = {
		menu: 'M4 7h16M4 12h16M4 17h16',
		close: 'M6 6l12 12M18 6L6 18',
		plus: 'M12 5v14M5 12h14',
		minus: 'M5 12h14',
		play: 'M8 5.5v13l11-6.5z',
		pause: 'M8 5v14M16 5v14',
		file: 'M7 3h7l5 5v13H7zM14 3v5h5',
		search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
		captions: 'M4 6h16v12H4zM8 11h3M13 11h3M8 14h8',
		user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5',
		grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
		eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
		image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01',
		book: 'M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4zM5 16a4 4 0 0 1 4-4h10',
		mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
		home: 'M4 11l8-7 8 7v9H4z',
		layers: 'M12 4l9 5-9 5-9-5zM3 14l9 5 9-5',
		receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
		users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 15c1.5.7 2.7 2.3 3.5 5',
		pen: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
		clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
		check: 'M5 12.5l4.5 4.5L19 7.5',
		upload: 'M12 15V5M8 9l4-4 4 4M5 15v4h14v-4',
		external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
		monitor: 'M3 5h18v11H3zM9 20h6M12 16v4',
		tablet: 'M6 3h12v18H6zM11 18h2',
		phone: 'M8 3h8v18H8zM11 18h2',
		history: 'M4 12a8 8 0 1 0 2.3-5.6M4 5v4h4M12 8v4l3 2',
		sparkle: 'M12 4v4M12 16v4M4 12h4M16 12h4'
	} as const;
	export type IconName = keyof typeof icons;
</script>

<script lang="ts">
	let {
		name,
		size = 20,
		label,
		class: klass = ''
	}: { name: IconName; size?: number; label?: string; class?: string } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="none"
	stroke="currentColor"
	stroke-width="1.25"
	stroke-linecap="round"
	stroke-linejoin="round"
	class={klass}
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
>
	<path d={icons[name]} />
</svg>
