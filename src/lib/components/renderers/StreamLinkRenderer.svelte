<script lang="ts">
	import StreamLink from '../StreamLink.svelte';

	let { value }: { value: unknown } = $props();
</script>

<StreamLink name={typeof value === 'string' ? value : ''} />
