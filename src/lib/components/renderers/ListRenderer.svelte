<script lang="ts">
	import ConfListTable from '../ConfListTable.svelte';

	let { value }: { value: unknown } = $props();
</script>

{#if Array.isArray(value) && value.length > 0}
	<ConfListTable items={value} />
{:else}
	-
{/if}
