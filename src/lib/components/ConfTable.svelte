<script lang="ts">
	import type { Snippet } from 'svelte';

	import Table from './Table.svelte';
	import TableBody from './TableBody.svelte';
	import TableHead from './TableHead.svelte';
	import TableHeadCol from './TableHeadCol.svelte';
	import TableRow from './TableRow.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<Table fixedLayout>
	<colgroup>
		<col class="parameter-column" />
		<col />
	</colgroup>
	<TableHead>
		<TableRow>
			<TableHeadCol>Parameter</TableHeadCol>
			<TableHeadCol>Value</TableHeadCol>
		</TableRow>
	</TableHead>
	<TableBody>
		{@render children()}
	</TableBody>
</Table>

<style>
	.parameter-column {
		width: 35%;
	}
</style>
