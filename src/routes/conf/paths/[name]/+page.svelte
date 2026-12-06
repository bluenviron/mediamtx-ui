<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import backIcon from '#lib/assets/icons/back.svg';
	import BackLink from '#lib/components/BackLink.svelte';
	import PathConf from '#lib/components/PathConf.svelte';
	import Search from '#lib/components/Search.svelte';
	import { searchFromURL } from '#lib/pagination.ts';
	import { configQueries } from '#lib/services/api/config/queries.ts';

	const name = $derived(page.params.name ?? '');
	const search = $derived(searchFromURL(page.url));

	const pathConf = createQuery(() => configQueries.path(name));
</script>

<div class="top-bar">
	{#if !pathConf.isError}
		<Search />
	{/if}
	<div class="back-link">
		<BackLink href={resolve('/conf/paths')} icon={backIcon}>Back to paths</BackLink>
	</div>
</div>

<h1>Path: {name}</h1>

{#if pathConf.isError}
	<p>Error: {pathConf.error.message}</p>
{:else if pathConf.data}
	<PathConf conf={pathConf.data} {search} />
{:else}
	<p>Loading…</p>
{/if}

<style>
	.top-bar {
		display: flex;
		margin-bottom: 40px;
		align-items: center;
		gap: 12px;
	}
	.back-link {
		margin-inline-start: auto;
	}
</style>
