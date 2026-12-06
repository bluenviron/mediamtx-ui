<script lang="ts">
	import type { Component } from 'svelte';

	import TableCol from './TableCol.svelte';

	let {
		key,
		value,
		search,
		render: Value
	}: {
		key: string;
		value: unknown;
		search: string;
		render: Component<{ value: unknown }>;
	} = $props();
</script>

{#if key.toLowerCase().includes(search)}
	<tr data-conf-param>
		<TableCol>{key}</TableCol>
		<TableCol><Value {value} /></TableCol>
	</tr>
{/if}
