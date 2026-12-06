<script lang="ts">
	import type { Component } from 'svelte';

	import TableCol from './TableCol.svelte';
	import TableRow from './TableRow.svelte';

	let {
		name,
		value,
		render: Value
	}: { name: string; value: unknown; render: Component<{ value: unknown }> } = $props();
</script>

{#if value !== undefined}
	<TableRow>
		<TableCol>{name}</TableCol>
		<TableCol><Value {value} /></TableCol>
	</TableRow>
{/if}
