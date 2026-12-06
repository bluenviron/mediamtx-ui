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
	import { configQueries } from '#lib/services/api/config/queries.ts';
	import { rtmpConnsAPI } from '#lib/services/api/rtmp/conns/api.ts';
	import { rtmpConnsQueries } from '#lib/services/api/rtmp/conns/queries.ts';
	import { rtmpsConnsAPI } from '#lib/services/api/rtmps/conns/api.ts';
	import { rtmpsConnsQueries } from '#lib/services/api/rtmps/conns/queries.ts';

	const globalConf = createQuery(() => configQueries.global());

	const encryption = $derived(globalConf.data?.rtmpEncryption);
	const showEncrypted = $derived(encryption === 'optional' || encryption === 'strict');
	const showPlain = $derived(encryption === 'no' || encryption === 'optional');

	const rtmpsPageNum = $derived(pageFromURL(page.url, 'pageRtmps'));
	const rtmpsSessions = createQuery(() => ({
		...rtmpsConnsQueries.list(rtmpsPageNum, ITEMS_PER_PAGE),
		enabled: showEncrypted
	}));

	const rtmpPageNum = $derived(pageFromURL(page.url, 'pageRtmp'));
	const rtmpSessions = createQuery(() => ({
		...rtmpConnsQueries.list(rtmpPageNum, ITEMS_PER_PAGE),
		enabled: showPlain
	}));

	const fmtTime = (t: string) => new Date(t).toLocaleString();
</script>

{#if showEncrypted}
	<h2>RTMPS connections</h2>
	{#if rtmpsSessions.isError}
		<p>Error: {rtmpsSessions.error.message}</p>
	{:else if rtmpsSessions.data}
		<Table>
			<TableHead>
				<TableRow>
					<TableHeadCol>ID</TableHeadCol>
					<TableHeadCol>Created</TableHeadCol>
					<TableHeadCol>Remote address</TableHeadCol>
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
				{#each rtmpsSessions.data.items as session (session.id)}
					<TableRow>
						<TableCol>
							<MonitorEntityLink
								href={resolve('/monitor/sessions/rtmps/conns/[uuid]', { uuid: session.id })}
								id={session.id}
							/>
						</TableCol>
						<TableCol>{fmtTime(session.created)}</TableCol>
						<TableCol>{session.remoteAddr}</TableCol>
						<TableCol>{session.user || '-'}</TableCol>
						<TableCol>{session.state}</TableCol>
						<TableCol><StreamLink name={session.path} /></TableCol>
						<TableCol>{formatBytes(session.inboundBytes)}</TableCol>
						<TableCol>{formatBytes(session.outboundBytes)}</TableCol>
						<TableCol>
							<Bitrate counter={session.inboundBytes} updatedAt={rtmpsSessions.dataUpdatedAt} />
						</TableCol>
						<TableCol>
							<Bitrate counter={session.outboundBytes} updatedAt={rtmpsSessions.dataUpdatedAt} />
						</TableCol>
						<TableCol class="actions-col">
							<Actions>
								<KickButton
									kick={() => rtmpsConnsAPI.kick(session.id)}
									queryKey={rtmpsConnsQueries.all()}
								/>
							</Actions>
						</TableCol>
					</TableRow>
				{:else}
					<TableEmptyRow colspan={11} />
				{/each}
			</TableBody>
		</Table>
		<div class="bottom-bar">
			<Paginator page={rtmpsPageNum} itemCount={rtmpsSessions.data.itemCount} param="pageRtmps" />
		</div>
	{:else}
		<p>Loading…</p>
	{/if}
{/if}

{#if showPlain}
	<h2>RTMP connections</h2>
	{#if rtmpSessions.isError}
		<p>Error: {rtmpSessions.error.message}</p>
	{:else if rtmpSessions.data}
		<Table>
			<TableHead>
				<TableRow>
					<TableHeadCol>ID</TableHeadCol>
					<TableHeadCol>Created</TableHeadCol>
					<TableHeadCol>Remote address</TableHeadCol>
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
				{#each rtmpSessions.data.items as session (session.id)}
					<TableRow>
						<TableCol>
							<MonitorEntityLink
								href={resolve('/monitor/sessions/rtmp/conns/[uuid]', { uuid: session.id })}
								id={session.id}
							/>
						</TableCol>
						<TableCol>{fmtTime(session.created)}</TableCol>
						<TableCol>{session.remoteAddr}</TableCol>
						<TableCol>{session.user || '-'}</TableCol>
						<TableCol>{session.state}</TableCol>
						<TableCol><StreamLink name={session.path} /></TableCol>
						<TableCol>{formatBytes(session.inboundBytes)}</TableCol>
						<TableCol>{formatBytes(session.outboundBytes)}</TableCol>
						<TableCol>
							<Bitrate counter={session.inboundBytes} updatedAt={rtmpSessions.dataUpdatedAt} />
						</TableCol>
						<TableCol>
							<Bitrate counter={session.outboundBytes} updatedAt={rtmpSessions.dataUpdatedAt} />
						</TableCol>
						<TableCol class="actions-col">
							<Actions>
								<KickButton
									kick={() => rtmpConnsAPI.kick(session.id)}
									queryKey={rtmpConnsQueries.all()}
								/>
							</Actions>
						</TableCol>
					</TableRow>
				{:else}
					<TableEmptyRow colspan={11} />
				{/each}
			</TableBody>
		</Table>
		<div class="bottom-bar">
			<Paginator page={rtmpPageNum} itemCount={rtmpSessions.data.itemCount} param="pageRtmp" />
		</div>
	{:else}
		<p>Loading…</p>
	{/if}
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
