<script lang="ts">
	let { value }: { value: unknown } = $props();
</script>

{#if Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string')}
	{value.join(', ')}
{:else}
	-
{/if}
