<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import type { PlacedTile } from '#lib/viewGrid.ts';

	import Paginator from '#lib/components/Paginator.svelte';
	import Search from '#lib/components/Search.svelte';
	import StreamBox from '#lib/components/StreamBox.svelte';
	import { ALL_STREAMS_COLS, ALL_STREAMS_ROWS, ALL_VIEW, VIEWS } from '#lib/config.ts';
	import { pageFromURL, searchFromURL } from '#lib/pagination.ts';
	import { pathsQueries } from '#lib/services/api/paths/queries.ts';
	import { paginateTiles } from '#lib/viewGrid.ts';

	const ALL_STREAMS_PER_PAGE = ALL_STREAMS_ROWS * ALL_STREAMS_COLS;

	const view = $derived(page.params.view ?? ALL_VIEW);
	const isAll = $derived(view === ALL_VIEW);
	const viewConfig = $derived(VIEWS.find((v) => v.name === view));
	const grid = $derived(isAll ? { rows: ALL_STREAMS_ROWS, cols: ALL_STREAMS_COLS } : viewConfig);

	const pageNum = $derived(pageFromURL(page.url, 'page'));
	const search = $derived(searchFromURL(page.url));
	const searchTerm = $derived(search.toLowerCase());

	const paths = createQuery(() => ({
		...pathsQueries.list(pageNum, ALL_STREAMS_PER_PAGE, search),
		enabled: isAll
	}));

	const viewPaths = $derived(
		(viewConfig?.paths ?? []).filter(({ name }) => name.toLowerCase().includes(searchTerm))
	);
	const viewPages = $derived(
		viewConfig ? paginateTiles(viewPaths, viewConfig.rows, viewConfig.cols) : []
	);
	const viewPage = $derived(viewPages[pageNum]);
	const range = $derived(
		isAll
			? undefined
			: { offset: viewPage?.offset ?? viewPaths.length, length: viewPage?.tiles.length ?? 0 }
	);

	const itemCount = $derived(isAll ? (paths.data?.itemCount ?? 0) : viewPaths.length);
	const tiles: PlacedTile[] = $derived(
		isAll
			? (paths.data?.items ?? []).map(({ name }, i) => ({
					name,
					rows: 1,
					cols: 1,
					row: Math.floor(i / ALL_STREAMS_COLS) + 1,
					col: (i % ALL_STREAMS_COLS) + 1
				}))
			: (viewPage?.tiles ?? [])
	);
	const loaded = $derived(!isAll || paths.isSuccess);
	const emptySlots = $derived(
		grid ? grid.rows * grid.cols - tiles.reduce((n, { rows, cols }) => n + rows * cols, 0) : 0
	);
</script>

<div class="streams">
	<div class="top-bar">
		<Search />
		<div class="spacer"></div>
		{#if grid}
			<Paginator page={pageNum} {itemCount} itemsPerPage={ALL_STREAMS_PER_PAGE} {range} />
		{/if}
	</div>
	{#if isAll && paths.isError}
		<p>Error: {paths.error.message}</p>
	{/if}
	{#if !grid}
		<div class="no-streams">
			<p>View not found.</p>
		</div>
	{:else if loaded && tiles.length === 0}
		<div class="no-streams">
			<p>No streams found.</p>
		</div>
	{:else}
		<div class="stream-view" style:--streams-cols={grid.cols} style:--streams-rows={grid.rows}>
			{#each tiles as { name, row, col, rows, cols } (`${row}:${col}:${name}`)}
				<StreamBox
					{name}
					{view}
					gridRow={`${row} / span ${rows}`}
					gridColumn={`${col} / span ${cols}`}
				/>
			{/each}
			{#each { length: emptySlots }}
				<div class="stream-placeholder" aria-hidden="true"></div>
			{/each}
		</div>
	{/if}
	{#if grid}
		<div class="bottom-bar">
			<Paginator page={pageNum} {itemCount} itemsPerPage={ALL_STREAMS_PER_PAGE} {range} />
		</div>
	{/if}
</div>

<style>
	.streams {
		display: flex;
		flex-direction: column;
		--remove-margin: 30px;
		margin: calc(var(--remove-margin) * -1) 0;
		height: calc(100% + var(--remove-margin) * 2);
	}
	.top-bar {
		display: flex;
		margin-bottom: 20px;
		align-items: center;
		justify-content: right;
	}
	.stream-view {
		display: grid;
		grid-template-columns: repeat(var(--streams-cols), minmax(0, 1fr));
		grid-template-rows: repeat(var(--streams-rows), minmax(0, 1fr));
		flex-grow: 1;
		gap: 20px;
	}
	.no-streams {
		display: flex;
		flex-grow: 1;
		align-items: center;
		justify-content: center;
	}
	.stream-placeholder {
		border: 3px solid black;
		border-radius: 4px;
	}
	.bottom-bar {
		display: flex;
		margin-top: 20px;
		justify-content: right;
	}
	.spacer {
		flex-grow: 1;
	}
</style>
