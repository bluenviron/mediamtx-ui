<script lang="ts">
	let { value }: { value: unknown } = $props();
</script>

{#if typeof value === 'string' && value !== ''}
	<code>{value}</code>
{:else}
	-
{/if}

<style>
	code {
		white-space: pre-wrap;
	}
</style>
