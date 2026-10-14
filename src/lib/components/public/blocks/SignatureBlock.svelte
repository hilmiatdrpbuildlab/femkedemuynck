<script lang="ts">
	import { Container } from '$lib/components/ui';
	import { Signature } from '$lib/components/editorial';
	import { str, type BlockProps } from './types';

	let { props }: BlockProps = $props();
</script>

<div class="pb-section-sm">
	<Container>
		<div class="lg:ml-[calc(5/12*100%)]">
			<Signature name={str(props.name) || 'Femke'} closing={str(props.closing)} />
		</div>
	</Container>
</div>
