<script lang="ts">
	let { value }: { value: unknown } = $props();

	const date = $derived(typeof value === 'string' && value !== '' ? new Date(value) : null);
</script>

{#if date && !Number.isNaN(date.getTime())}
	<time datetime={date.toISOString()}>{date.toLocaleString()}</time>
{:else}
	-
{/if}
