<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import type { InternalUser } from '#lib/services/api/config/types.ts';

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

	const users = createQuery(() => configQueries.internalUsers(pageNum, ITEMS_PER_PAGE, search));

	const formatList = (items: string[]) => (items.length === 0 ? '-' : items.join(', '));

	const formatPermissions = (user: InternalUser) =>
		formatList(user.permissions.map((p) => (p.path ? `${p.action} (${p.path})` : p.action)));
</script>

<h1>Internal users configuration</h1>

{#if !users.isError}
	<div class="top-bar">
		<Search />
	</div>
{/if}

{#if users.isError}
	<p>Error: {users.error.message}</p>
{:else if users.data}
	<Table>
		<TableHead>
			<TableRow>
				<TableHeadCol>User</TableHeadCol>
				<TableHeadCol>IPs</TableHeadCol>
				<TableHeadCol>Permissions</TableHeadCol>
			</TableRow>
		</TableHead>
		<TableBody>
			{#each users.data.items as user (user.id)}
				<TableRow>
					<TableCol>{user.user || '-'}</TableCol>
					<TableCol>{formatList(user.ips)}</TableCol>
					<TableCol>{formatPermissions(user)}</TableCol>
				</TableRow>
			{:else}
				<TableEmptyRow colspan={3} />
			{/each}
		</TableBody>
	</Table>
	<div class="bottom-bar">
		<Paginator page={pageNum} itemCount={users.data.itemCount} />
	</div>
{:else}
	<p>Loading…</p>
{/if}

<style>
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
