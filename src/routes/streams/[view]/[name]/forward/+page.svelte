<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Bitrate from '#lib/components/Bitrate.svelte';
	import Paginator from '#lib/components/Paginator.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableCol from '#lib/components/TableCol.svelte';
	import TableEmptyRow from '#lib/components/TableEmptyRow.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import { formatBytes } from '#lib/format.ts';
	import { forwardDestTypeLabel } from '#lib/forwardDestTypeLabel.ts';
	import { ITEMS_PER_PAGE, pageFromURL } from '#lib/pagination.ts';
	import { pathsQueries } from '#lib/services/api/paths/queries.ts';

	const name = $derived(page.params.name ?? '');

	const pageNum = $derived(pageFromURL(page.url, 'page'));

	const forwardDests = createQuery(() => ({
		...pathsQueries.forwardDests(name, pageNum, ITEMS_PER_PAGE),
		refetchInterval: 5_000
	}));
</script>

{#if forwardDests.isError}
	<p>Error: {forwardDests.error.message}</p>
{:else if forwardDests.data}
	<Table>
		<TableHead>
			<TableRow>
				<TableHeadCol>Type</TableHeadCol>
				<TableHeadCol>State</TableHeadCol>
				<TableHeadCol>Created</TableHeadCol>
				<TableHeadCol>Outbound bytes</TableHeadCol>
				<TableHeadCol>Bitrate</TableHeadCol>
			</TableRow>
		</TableHead>
		<TableBody>
			{#each forwardDests.data.items as dest (dest.id)}
				<TableRow>
					<TableCol>{forwardDestTypeLabel(dest.type)}</TableCol>
					<TableCol>{dest.state}</TableCol>
					<TableCol>{new Date(dest.created).toLocaleString()}</TableCol>
					<TableCol>{formatBytes(dest.outboundBytes)}</TableCol>
					<TableCol>
						<Bitrate counter={dest.outboundBytes} updatedAt={forwardDests.dataUpdatedAt} />
					</TableCol>
				</TableRow>
			{:else}
				<TableEmptyRow colspan={6} />
			{/each}
		</TableBody>
	</Table>
	{#if forwardDests.data.itemCount > 0}
		<div class="bottom-bar">
			<Paginator page={pageNum} itemCount={forwardDests.data.itemCount} />
		</div>
	{/if}
{:else}
	<p>Loading…</p>
{/if}

<style>
	.bottom-bar {
		display: flex;
		margin-top: 20px;
		justify-content: flex-end;
	}
</style>
