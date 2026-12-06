<script lang="ts">
	import Table from './Table.svelte';
	import TableBody from './TableBody.svelte';
	import TableCol from './TableCol.svelte';
	import TableEmptyRow from './TableEmptyRow.svelte';
	import TableHead from './TableHead.svelte';
	import TableHeadCol from './TableHeadCol.svelte';
	import TableRow from './TableRow.svelte';

	let { items }: { items: unknown[] } = $props();

	const isRecord = (value: unknown): value is Record<string, unknown> =>
		typeof value === 'object' && value !== null && !Array.isArray(value);

	const columns = $derived(
		items.some(isRecord)
			? [...new Set(items.filter(isRecord).flatMap((item) => Object.keys(item)))]
			: ['value']
	);

	const formatCell = (item: unknown, column: string): string => {
		const value = isRecord(item) ? item[column] : item;
		if (value === null || value === undefined || value === '') {
			return '-';
		}
		return typeof value === 'object' ? JSON.stringify(value) : String(value);
	};
</script>

<div class="list-table">
	<Table>
		<TableHead>
			<TableRow>
				{#each columns as column (column)}
					<TableHeadCol>{column}</TableHeadCol>
				{/each}
			</TableRow>
		</TableHead>
		<TableBody>
			{#each items as item, i (i)}
				<TableRow>
					{#each columns as column (column)}
						<TableCol>{formatCell(item, column)}</TableCol>
					{/each}
				</TableRow>
			{:else}
				<TableEmptyRow colspan={columns.length} />
			{/each}
		</TableBody>
	</Table>
</div>

<style>
	.list-table {
		overflow-x: auto;
	}
</style>
