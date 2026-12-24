<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import type { Encryption } from '#lib/services/api/config/types.ts';

	import SessionCountRow from '#lib/components/SessionCountRow.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableEmptyRow from '#lib/components/TableEmptyRow.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import { configQueries } from '#lib/services/api/config/queries.ts';
	import { hlsMuxersQueries } from '#lib/services/api/hls/muxers/queries.ts';
	import { hlsSessionsQueries } from '#lib/services/api/hls/sessions/queries.ts';
	import { moqSessionsQueries } from '#lib/services/api/moq/sessions/queries.ts';
	import { rtmpConnsQueries } from '#lib/services/api/rtmp/conns/queries.ts';
	import { rtmpsConnsQueries } from '#lib/services/api/rtmps/conns/queries.ts';
	import { rtspConnsQueries } from '#lib/services/api/rtsp/conns/queries.ts';
	import { rtspSessionsQueries } from '#lib/services/api/rtsp/sessions/queries.ts';
	import { rtspsConnsQueries } from '#lib/services/api/rtsps/conns/queries.ts';
	import { rtspsSessionsQueries } from '#lib/services/api/rtsps/sessions/queries.ts';
	import { srtConnsQueries } from '#lib/services/api/srt/conns/queries.ts';
	import { webrtcSessionsQueries } from '#lib/services/api/webrtc/sessions/queries.ts';

	const globalConf = createQuery(() => configQueries.global());

	const plainEnabled = (encryption?: Encryption) =>
		encryption === 'no' || encryption === 'optional';
	const encryptedEnabled = (encryption?: Encryption) =>
		encryption === 'optional' || encryption === 'strict';
</script>

{#if globalConf.isError}
	<p>Error: {globalConf.error.message}</p>
{:else if globalConf.data}
	{const conf = $derived(globalConf.data)}
	<Table>
		<TableHead>
			<TableRow>
				<TableHeadCol>Entity</TableHeadCol>
				<TableHeadCol>Count</TableHeadCol>
			</TableRow>
		</TableHead>
		<TableBody>
			{#if conf.moq}
				<SessionCountRow
					query={moqSessionsQueries.list(0, 1)}
					label="Media-over-QUIC sessions"
					href={resolve('/monitor/sessions/moq')}
				/>
			{/if}
			{#if conf.webrtc}
				<SessionCountRow
					query={webrtcSessionsQueries.list(0, 1)}
					label="WebRTC sessions"
					href={resolve('/monitor/sessions/webrtc')}
				/>
			{/if}
			{#if conf.srt}
				<SessionCountRow
					query={srtConnsQueries.list(0, 1)}
					label="SRT connections"
					href={resolve('/monitor/sessions/srt')}
				/>
			{/if}
			{#if conf.rtsp}
				{#if encryptedEnabled(conf.rtspEncryption)}
					<SessionCountRow
						query={rtspsSessionsQueries.list(0, 1)}
						label="RTSPS sessions"
						href={resolve('/monitor/sessions/rtsp')}
					/>
					<SessionCountRow
						query={rtspsConnsQueries.list(0, 1)}
						label="RTSPS connections"
						href={resolve('/monitor/sessions/rtsp')}
					/>
				{/if}
				{#if plainEnabled(conf.rtspEncryption)}
					<SessionCountRow
						query={rtspSessionsQueries.list(0, 1)}
						label="RTSP sessions"
						href={resolve('/monitor/sessions/rtsp')}
					/>
					<SessionCountRow
						query={rtspConnsQueries.list(0, 1)}
						label="RTSP connections"
						href={resolve('/monitor/sessions/rtsp')}
					/>
				{/if}
			{/if}
			{#if conf.rtmp}
				{#if encryptedEnabled(conf.rtmpEncryption)}
					<SessionCountRow
						query={rtmpsConnsQueries.list(0, 1)}
						label="RTMPS connections"
						href={resolve('/monitor/sessions/rtmp')}
					/>
				{/if}
				{#if plainEnabled(conf.rtmpEncryption)}
					<SessionCountRow
						query={rtmpConnsQueries.list(0, 1)}
						label="RTMP connections"
						href={resolve('/monitor/sessions/rtmp')}
					/>
				{/if}
			{/if}
			{#if conf.hls}
				<SessionCountRow
					query={hlsMuxersQueries.list(0, 1)}
					label="HLS muxers"
					href={resolve('/monitor/sessions/hls')}
				/>
				<SessionCountRow
					query={hlsSessionsQueries.list(0, 1)}
					label="HLS sessions"
					href={resolve('/monitor/sessions/hls')}
				/>
			{/if}
			{#if !conf.moq && !conf.webrtc && !conf.srt && !conf.rtsp && !conf.rtmp && !conf.hls}
				<TableEmptyRow colspan={2} />
			{/if}
		</TableBody>
	</Table>
{:else}
	<p>Loading…</p>
{/if}
