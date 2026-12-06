<script lang="ts">
	let { value }: { value: unknown } = $props();
</script>

{typeof value === 'number' ? value : '-'}
