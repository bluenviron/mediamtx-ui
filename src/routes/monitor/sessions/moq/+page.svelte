<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Actions from '#lib/components/Actions.svelte';
	import Bitrate from '#lib/components/Bitrate.svelte';
	import KickButton from '#lib/components/KickButton.svelte';
	import MonitorEntityLink from '#lib/components/MonitorEntityLink.svelte';
	import Paginator from '#lib/components/Paginator.svelte';
	import StreamLink from '#lib/components/StreamLink.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableCol from '#lib/components/TableCol.svelte';
	import TableEmptyRow from '#lib/components/TableEmptyRow.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import { formatBytes } from '#lib/format.ts';
	import { ITEMS_PER_PAGE, pageFromURL } from '#lib/pagination.ts';
	import { moqSessionsAPI } from '#lib/services/api/moq/sessions/api.ts';
	import { moqSessionsQueries } from '#lib/services/api/moq/sessions/queries.ts';

	const pageNum = $derived(pageFromURL(page.url, 'page'));

	const sessions = createQuery(() => moqSessionsQueries.list(pageNum, ITEMS_PER_PAGE));

	const fmtTime = (t: string) => new Date(t).toLocaleString();
</script>

<h2>Media-over-QUIC sessions</h2>
{#if sessions.isError}
	<p>Error: {sessions.error.message}</p>
{:else if sessions.data}
	<Table>
		<TableHead>
			<TableRow>
				<TableHeadCol>ID</TableHeadCol>
				<TableHeadCol>Created</TableHeadCol>
				<TableHeadCol>Remote address</TableHeadCol>
				<TableHeadCol>Transport</TableHeadCol>
				<TableHeadCol>Version</TableHeadCol>
				<TableHeadCol>User</TableHeadCol>
				<TableHeadCol>State</TableHeadCol>
				<TableHeadCol>Path</TableHeadCol>
				<TableHeadCol>Inbound bytes</TableHeadCol>
				<TableHeadCol>Outbound bytes</TableHeadCol>
				<TableHeadCol>Inbound bitrate</TableHeadCol>
				<TableHeadCol>Outbound bitrate</TableHeadCol>
				<TableHeadCol class="actions-col">Actions</TableHeadCol>
			</TableRow>
		</TableHead>
		<TableBody>
			{#each sessions.data.items as session (session.id)}
				<TableRow>
					<TableCol>
						<MonitorEntityLink
							href={resolve('/monitor/sessions/moq/sessions/[uuid]', { uuid: session.id })}
							id={session.id}
						/>
					</TableCol>
					<TableCol>{fmtTime(session.created)}</TableCol>
					<TableCol>{session.remoteAddr}</TableCol>
					<TableCol>{session.transport}</TableCol>
					<TableCol>{session.version}</TableCol>
					<TableCol>{session.user || '-'}</TableCol>
					<TableCol>{session.state}</TableCol>
					<TableCol><StreamLink name={session.path} /></TableCol>
					<TableCol>{formatBytes(session.inboundBytes)}</TableCol>
					<TableCol>{formatBytes(session.outboundBytes)}</TableCol>
					<TableCol>
						<Bitrate counter={session.inboundBytes} updatedAt={sessions.dataUpdatedAt} />
					</TableCol>
					<TableCol>
						<Bitrate counter={session.outboundBytes} updatedAt={sessions.dataUpdatedAt} />
					</TableCol>
					<TableCol class="actions-col">
						<Actions>
							<KickButton
								kick={() => moqSessionsAPI.kick(session.id)}
								queryKey={moqSessionsQueries.all()}
							/>
						</Actions>
					</TableCol>
				</TableRow>
			{:else}
				<TableEmptyRow colspan={13} />
			{/each}
		</TableBody>
	</Table>
	<div class="bottom-bar">
		<Paginator page={pageNum} itemCount={sessions.data.itemCount} />
	</div>
{:else}
	<p>Loading…</p>
{/if}

<style>
	:global(.actions-col) {
		width: 1px;
		white-space: nowrap;
	}
	.bottom-bar {
		display: flex;
		margin-top: 20px;
		justify-content: flex-end;
	}
</style>
