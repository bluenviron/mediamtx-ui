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
	import { rtspConnsAPI } from '#lib/services/api/rtsp/conns/api.ts';
	import { rtspConnsQueries } from '#lib/services/api/rtsp/conns/queries.ts';
	import { rtspSessionsAPI } from '#lib/services/api/rtsp/sessions/api.ts';
	import { rtspSessionsQueries } from '#lib/services/api/rtsp/sessions/queries.ts';
	import { rtspsConnsAPI } from '#lib/services/api/rtsps/conns/api.ts';
	import { rtspsConnsQueries } from '#lib/services/api/rtsps/conns/queries.ts';
	import { rtspsSessionsAPI } from '#lib/services/api/rtsps/sessions/api.ts';
	import { rtspsSessionsQueries } from '#lib/services/api/rtsps/sessions/queries.ts';

	const globalConf = createQuery(() => configQueries.global());

	const encryption = $derived(globalConf.data?.rtspEncryption);
	const showEncrypted = $derived(encryption === 'optional' || encryption === 'strict');
	const showPlain = $derived(encryption === 'no' || encryption === 'optional');

	const rtspsPageNum = $derived(pageFromURL(page.url, 'pageRtsps'));
	const rtspsSessions = createQuery(() => ({
		...rtspsSessionsQueries.list(rtspsPageNum, ITEMS_PER_PAGE),
		enabled: showEncrypted
	}));

	const rtspsConnsPageNum = $derived(pageFromURL(page.url, 'pageRtspsConns'));
	const rtspsConns = createQuery(() => ({
		...rtspsConnsQueries.list(rtspsConnsPageNum, ITEMS_PER_PAGE),
		enabled: showEncrypted
	}));

	const rtspPageNum = $derived(pageFromURL(page.url, 'pageRtsp'));
	const rtspSessions = createQuery(() => ({
		...rtspSessionsQueries.list(rtspPageNum, ITEMS_PER_PAGE),
		enabled: showPlain
	}));

	const rtspConnsPageNum = $derived(pageFromURL(page.url, 'pageRtspConns'));
	const rtspConns = createQuery(() => ({
		...rtspConnsQueries.list(rtspConnsPageNum, ITEMS_PER_PAGE),
		enabled: showPlain
	}));

	const fmtTime = (t: string) => new Date(t).toLocaleString();
</script>

{#if showEncrypted}
	<h2>RTSPS sessions</h2>
	{#if rtspsSessions.isError}
		<p>Error: {rtspsSessions.error.message}</p>
	{:else if rtspsSessions.data}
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
				{#each rtspsSessions.data.items as session (session.id)}
					<TableRow>
						<TableCol>
							<MonitorEntityLink
								href={resolve('/monitor/sessions/rtsps/sessions/[uuid]', { uuid: session.id })}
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
							<Bitrate counter={session.inboundBytes} updatedAt={rtspsSessions.dataUpdatedAt} />
						</TableCol>
						<TableCol>
							<Bitrate counter={session.outboundBytes} updatedAt={rtspsSessions.dataUpdatedAt} />
						</TableCol>
						<TableCol class="actions-col">
							<Actions>
								<KickButton
									kick={() => rtspsSessionsAPI.kick(session.id)}
									queryKey={rtspsSessionsQueries.all()}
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
			<Paginator page={rtspsPageNum} itemCount={rtspsSessions.data.itemCount} param="pageRtsps" />
		</div>
	{:else}
		<p>Loading…</p>
	{/if}
{/if}

{#if showEncrypted}
	<h2>RTSPS connections</h2>
	{#if rtspsConns.isError}
		<p>Error: {rtspsConns.error.message}</p>
	{:else if rtspsConns.data}
		<Table>
			<TableHead>
				<TableRow>
					<TableHeadCol>ID</TableHeadCol>
					<TableHeadCol>Created</TableHeadCol>
					<TableHeadCol>Remote address</TableHeadCol>
					<TableHeadCol>Session</TableHeadCol>
					<TableHeadCol>Inbound bytes</TableHeadCol>
					<TableHeadCol>Outbound bytes</TableHeadCol>
					<TableHeadCol>Inbound bitrate</TableHeadCol>
					<TableHeadCol>Outbound bitrate</TableHeadCol>
					<TableHeadCol class="actions-col">Actions</TableHeadCol>
				</TableRow>
			</TableHead>
			<TableBody>
				{#each rtspsConns.data.items as conn (conn.id)}
					<TableRow>
						<TableCol>
							<MonitorEntityLink
								href={resolve('/monitor/sessions/rtsps/conns/[uuid]', { uuid: conn.id })}
								id={conn.id}
							/>
						</TableCol>
						<TableCol>{fmtTime(conn.created)}</TableCol>
						<TableCol>{conn.remoteAddr}</TableCol>
						<TableCol>{conn.session ?? '-'}</TableCol>
						<TableCol>{formatBytes(conn.inboundBytes)}</TableCol>
						<TableCol>{formatBytes(conn.outboundBytes)}</TableCol>
						<TableCol>
							<Bitrate counter={conn.inboundBytes} updatedAt={rtspsConns.dataUpdatedAt} />
						</TableCol>
						<TableCol>
							<Bitrate counter={conn.outboundBytes} updatedAt={rtspsConns.dataUpdatedAt} />
						</TableCol>
						<TableCol class="actions-col">
							<Actions>
								<KickButton
									kick={() => rtspsConnsAPI.kick(conn.id)}
									queryKey={rtspsConnsQueries.all()}
								/>
							</Actions>
						</TableCol>
					</TableRow>
				{:else}
					<TableEmptyRow colspan={9} />
				{/each}
			</TableBody>
		</Table>
		<div class="bottom-bar">
			<Paginator
				page={rtspsConnsPageNum}
				itemCount={rtspsConns.data.itemCount}
				param="pageRtspsConns"
			/>
		</div>
	{:else}
		<p>Loading…</p>
	{/if}
{/if}

{#if showPlain}
	<h2>RTSP sessions</h2>
	{#if rtspSessions.isError}
		<p>Error: {rtspSessions.error.message}</p>
	{:else if rtspSessions.data}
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
				{#each rtspSessions.data.items as session (session.id)}
					<TableRow>
						<TableCol>
							<MonitorEntityLink
								href={resolve('/monitor/sessions/rtsp/sessions/[uuid]', { uuid: session.id })}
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
							<Bitrate counter={session.inboundBytes} updatedAt={rtspSessions.dataUpdatedAt} />
						</TableCol>
						<TableCol>
							<Bitrate counter={session.outboundBytes} updatedAt={rtspSessions.dataUpdatedAt} />
						</TableCol>
						<TableCol class="actions-col">
							<Actions>
								<KickButton
									kick={() => rtspSessionsAPI.kick(session.id)}
									queryKey={rtspSessionsQueries.all()}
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
			<Paginator page={rtspPageNum} itemCount={rtspSessions.data.itemCount} param="pageRtsp" />
		</div>
	{:else}
		<p>Loading…</p>
	{/if}
{/if}

{#if showPlain}
	<h2>RTSP connections</h2>
	{#if rtspConns.isError}
		<p>Error: {rtspConns.error.message}</p>
	{:else if rtspConns.data}
		<Table>
			<TableHead>
				<TableRow>
					<TableHeadCol>ID</TableHeadCol>
					<TableHeadCol>Created</TableHeadCol>
					<TableHeadCol>Remote address</TableHeadCol>
					<TableHeadCol>Session</TableHeadCol>
					<TableHeadCol>Inbound bytes</TableHeadCol>
					<TableHeadCol>Outbound bytes</TableHeadCol>
					<TableHeadCol>Inbound bitrate</TableHeadCol>
					<TableHeadCol>Outbound bitrate</TableHeadCol>
					<TableHeadCol class="actions-col">Actions</TableHeadCol>
				</TableRow>
			</TableHead>
			<TableBody>
				{#each rtspConns.data.items as conn (conn.id)}
					<TableRow>
						<TableCol>
							<MonitorEntityLink
								href={resolve('/monitor/sessions/rtsp/conns/[uuid]', { uuid: conn.id })}
								id={conn.id}
							/>
						</TableCol>
						<TableCol>{fmtTime(conn.created)}</TableCol>
						<TableCol>{conn.remoteAddr}</TableCol>
						<TableCol>{conn.session ?? '-'}</TableCol>
						<TableCol>{formatBytes(conn.inboundBytes)}</TableCol>
						<TableCol>{formatBytes(conn.outboundBytes)}</TableCol>
						<TableCol>
							<Bitrate counter={conn.inboundBytes} updatedAt={rtspConns.dataUpdatedAt} />
						</TableCol>
						<TableCol>
							<Bitrate counter={conn.outboundBytes} updatedAt={rtspConns.dataUpdatedAt} />
						</TableCol>
						<TableCol class="actions-col">
							<Actions>
								<KickButton
									kick={() => rtspConnsAPI.kick(conn.id)}
									queryKey={rtspConnsQueries.all()}
								/>
							</Actions>
						</TableCol>
					</TableRow>
				{:else}
					<TableEmptyRow colspan={9} />
				{/each}
			</TableBody>
		</Table>
		<div class="bottom-bar">
			<Paginator
				page={rtspConnsPageNum}
				itemCount={rtspConns.data.itemCount}
				param="pageRtspConns"
			/>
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
