<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Paginator from '#lib/components/Paginator.svelte';
	import Search from '#lib/components/Search.svelte';
	import StreamBox from '#lib/components/StreamBox.svelte';
	import { ALL_VIEW, VIEWS, STREAMS_COLUMNS, STREAMS_ROWS } from '#lib/config.ts';
	import { pageFromURL, searchFromURL } from '#lib/pagination.ts';
	import { pathsQueries } from '#lib/services/api/paths/queries.ts';

	const STREAMS_PER_PAGE = STREAMS_COLUMNS * STREAMS_ROWS;

	const view = $derived(page.params.view ?? ALL_VIEW);
	const isAll = $derived(view === ALL_VIEW);
	const viewConfig = $derived(VIEWS.find((v) => v.name === view));

	const pageNum = $derived(pageFromURL(page.url, 'page'));
	const search = $derived(searchFromURL(page.url));

	const paths = createQuery(() => ({
		...pathsQueries.list(pageNum, STREAMS_PER_PAGE, search),
		enabled: isAll
	}));

	const viewNames = $derived(
		(viewConfig?.paths ?? []).filter((n) => n.toLowerCase().includes(search.toLowerCase()))
	);

	const itemCount = $derived(isAll ? (paths.data?.itemCount ?? 0) : viewNames.length);
	const names = $derived(
		isAll
			? (paths.data?.items ?? []).map((i) => i.name)
			: viewNames.slice(pageNum * STREAMS_PER_PAGE, (pageNum + 1) * STREAMS_PER_PAGE)
	);
	const loaded = $derived(!isAll || paths.isSuccess);
	const emptySlots = $derived(Math.max(0, STREAMS_PER_PAGE - names.length));
</script>

<div class="streams">
	<div class="top-bar">
		<Search />
		<div class="spacer"></div>
		<Paginator page={pageNum} {itemCount} itemsPerPage={STREAMS_PER_PAGE} />
	</div>
	{#if isAll && paths.isError}
		<p>Error: {paths.error.message}</p>
	{/if}
	{#if !isAll && !viewConfig}
		<div class="no-streams">
			<p>View not found.</p>
		</div>
	{:else if loaded && names.length === 0}
		<div class="no-streams">
			<p>No streams found.</p>
		</div>
	{:else}
		<div
			class="stream-view"
			style:--streams-cols={STREAMS_COLUMNS}
			style:--streams-rows={STREAMS_ROWS}
		>
			{#each names as name (name)}
				<StreamBox {name} {view} />
			{/each}
			{#each { length: emptySlots }}
				<div class="stream-placeholder" aria-hidden="true"></div>
			{/each}
		</div>
	{/if}
	<div class="bottom-bar">
		<Paginator page={pageNum} {itemCount} itemsPerPage={STREAMS_PER_PAGE} />
	</div>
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
