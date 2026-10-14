<script lang="ts">
	import { Container, Divider } from '$lib/components/ui';
	import { str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
	const variant = $derived((str(props.variant) || 'ornament') as 'rule' | 'ornament' | 'mark' | 'double');
</script>

<div class="py-8">
	<Container class="max-w-2xl!">
		<Divider {variant} mark={str(props.mark)} />
	</Container>
</div>
