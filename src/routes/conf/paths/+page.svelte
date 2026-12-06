<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Paginator from '#lib/components/Paginator.svelte';
	import Search from '#lib/components/Search.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableCol from '#lib/components/TableCol.svelte';
	import TableEmptyRow from '#lib/components/TableEmptyRow.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import { ITEMS_PER_PAGE, pageFromURL, searchFromURL } from '#lib/pagination.ts';
	import { configQueries } from '#lib/services/api/config/queries.ts';

	const pageNum = $derived(pageFromURL(page.url, 'page'));
	const search = $derived(searchFromURL(page.url));

	const paths = createQuery(() => configQueries.paths(pageNum, ITEMS_PER_PAGE, search));
</script>

<h1>Path-specific configuration</h1>

{#if !paths.isError}
	<div class="top-bar">
		<Search />
	</div>
{/if}

{#if paths.isError}
	<p>Error: {paths.error.message}</p>
{:else if paths.data}
	<Table>
		<TableHead>
			<TableRow>
				<TableHeadCol>Path name</TableHeadCol>
			</TableRow>
		</TableHead>
		<TableBody>
			{#each paths.data.items as item (item.name)}
				<TableRow>
					<TableCol>
						<a
							class="entity-link"
							href={resolve('/conf/paths/[name]', { name: encodeURIComponent(String(item.name)) })}
						>
							{item.name}
						</a>
					</TableCol>
				</TableRow>
			{:else}
				<TableEmptyRow colspan={1} />
			{/each}
		</TableBody>
	</Table>
	<div class="bottom-bar">
		<Paginator page={pageNum} itemCount={paths.data.itemCount} />
	</div>
{:else}
	<p>Loading…</p>
{/if}

<style>
	a {
		text-decoration: underline;
	}
	a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.top-bar {
		display: flex;
		margin-bottom: 40px;
		align-items: center;
	}
	.bottom-bar {
		display: flex;
		margin-top: 20px;
		justify-content: flex-end;
	}
</style>
