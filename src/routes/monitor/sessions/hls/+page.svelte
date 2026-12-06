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
	import { hlsMuxersQueries } from '#lib/services/api/hls/muxers/queries.ts';
	import { hlsSessionsAPI } from '#lib/services/api/hls/sessions/api.ts';
	import { hlsSessionsQueries } from '#lib/services/api/hls/sessions/queries.ts';

	const sessionsPage = $derived(pageFromURL(page.url, 'pageHls'));
	const muxersPage = $derived(pageFromURL(page.url, 'pageHlsMuxers'));

	const sessions = createQuery(() => hlsSessionsQueries.list(sessionsPage, ITEMS_PER_PAGE));
	const muxers = createQuery(() => hlsMuxersQueries.list(muxersPage, ITEMS_PER_PAGE));

	const fmtTime = (t: string) => new Date(t).toLocaleString();
</script>

<h2>HLS sessions</h2>
{#if sessions.isError}
	<p>Error: {sessions.error.message}</p>
{:else if sessions.data}
	<Table>
		<TableHead>
			<TableRow>
				<TableHeadCol>ID</TableHeadCol>
				<TableHeadCol>Created</TableHeadCol>
				<TableHeadCol>Remote address</TableHeadCol>
				<TableHeadCol>Path</TableHeadCol>
				<TableHeadCol>User</TableHeadCol>
				<TableHeadCol>Outbound bytes</TableHeadCol>
				<TableHeadCol>Outbound bitrate</TableHeadCol>
				<TableHeadCol class="actions-col">Actions</TableHeadCol>
			</TableRow>
		</TableHead>
		<TableBody>
			{#each sessions.data.items as session (session.id)}
				<TableRow>
					<TableCol>
						<MonitorEntityLink
							href={resolve('/monitor/sessions/hls/sessions/[uuid]', { uuid: session.id })}
							id={session.id}
						/>
					</TableCol>
					<TableCol>{fmtTime(session.created)}</TableCol>
					<TableCol>{session.remoteAddr}</TableCol>
					<TableCol><StreamLink name={session.path} /></TableCol>
					<TableCol>{session.user || '-'}</TableCol>
					<TableCol>{formatBytes(session.outboundBytes)}</TableCol>
					<TableCol>
						<Bitrate counter={session.outboundBytes} updatedAt={sessions.dataUpdatedAt} />
					</TableCol>
					<TableCol class="actions-col">
						<Actions>
							<KickButton
								kick={() => hlsSessionsAPI.kick(session.id)}
								queryKey={hlsSessionsQueries.all()}
							/>
						</Actions>
					</TableCol>
				</TableRow>
			{:else}
				<TableEmptyRow colspan={8} />
			{/each}
		</TableBody>
	</Table>
	<div class="bottom-bar">
		<Paginator page={sessionsPage} itemCount={sessions.data.itemCount} param="pageHls" />
	</div>
{:else}
	<p>Loading…</p>
{/if}

<h2>HLS muxers</h2>
{#if muxers.isError}
	<p>Error: {muxers.error.message}</p>
{:else if muxers.data}
	<Table>
		<TableHead>
			<TableRow>
				<TableHeadCol>Path</TableHeadCol>
				<TableHeadCol>Created</TableHeadCol>
				<TableHeadCol>Last request</TableHeadCol>
				<TableHeadCol>Outbound bytes</TableHeadCol>
				<TableHeadCol>Outbound bitrate</TableHeadCol>
				<TableHeadCol>Outbound frames discarded</TableHeadCol>
			</TableRow>
		</TableHead>
		<TableBody>
			{#each muxers.data.items as muxer (muxer.path)}
				<TableRow>
					<TableCol><StreamLink name={muxer.path} /></TableCol>
					<TableCol>{fmtTime(muxer.created)}</TableCol>
					<TableCol>{fmtTime(muxer.lastRequest)}</TableCol>
					<TableCol>{formatBytes(muxer.outboundBytes)}</TableCol>
					<TableCol>
						<Bitrate counter={muxer.outboundBytes} updatedAt={muxers.dataUpdatedAt} />
					</TableCol>
					<TableCol>{muxer.outboundFramesDiscarded}</TableCol>
				</TableRow>
			{:else}
				<TableEmptyRow colspan={6} />
			{/each}
		</TableBody>
	</Table>
	<div class="bottom-bar">
		<Paginator page={muxersPage} itemCount={muxers.data.itemCount} param="pageHlsMuxers" />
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
