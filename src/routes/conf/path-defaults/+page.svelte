<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import PathConf from '#lib/components/PathConf.svelte';
	import Search from '#lib/components/Search.svelte';
	import { searchFromURL } from '#lib/pagination.ts';
	import { configQueries } from '#lib/services/api/config/queries.ts';

	const search = $derived(searchFromURL(page.url));
	const pathDefaults = createQuery(() => configQueries.pathDefaults());
</script>

<h1>Path default configuration</h1>

{#if !pathDefaults.isError}
	<div class="top-bar">
		<Search />
	</div>
{/if}

{#if pathDefaults.isError}
	<p>Error: {pathDefaults.error.message}</p>
{:else if pathDefaults.data}
	<PathConf conf={pathDefaults.data} {search} />
{:else}
	<p>Loading…</p>
{/if}

<style>
	.top-bar {
		display: flex;
		margin-bottom: 40px;
		align-items: center;
	}
</style>
