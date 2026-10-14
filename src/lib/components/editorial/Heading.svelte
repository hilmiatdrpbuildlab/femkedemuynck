<!-- Heading: renders CMS text with the brand-safe inline grammar. *word* turns one word roman inside an italic head. -->
<script lang="ts">
	import Text, { type TextRole } from '../ui/text/Text.svelte';
	import { inline } from '$lib/utils/inline';

	let {
		text,
		as = 'h2',
		role = 'h2',
		class: klass = '',
		...rest
	}: { text: string; as?: string; role?: TextRole; class?: string; [key: string]: unknown } = $props();
</script>

<Text {as} {role} html={inline(text, { heading: true })} class={klass} {...rest} />
