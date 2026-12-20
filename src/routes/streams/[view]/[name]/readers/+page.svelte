<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Button from '#lib/components/Button.svelte';
	import Dialog from '#lib/components/Dialog.svelte';
	import Paginator from '#lib/components/Paginator.svelte';
	import ReaderRow from '#lib/components/ReaderRow.svelte';
	import Select from '#lib/components/Select.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableEmptyRow from '#lib/components/TableEmptyRow.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import {
		MEDIAMTX_AVAILABLE_PROTOCOLS,
		MEDIAMTX_HOST,
		MEDIAMTX_RTMP_ENCRYPTED_ONLY,
		MEDIAMTX_RTMP_PORT,
		MEDIAMTX_RTSP_ENCRYPTED_ONLY,
		MEDIAMTX_RTSP_PORT,
		MEDIAMTX_SRT_PORT
	} from '#lib/config.ts';
	import { ITEMS_PER_PAGE, pageFromURL } from '#lib/pagination.ts';
	import { pathsQueries } from '#lib/services/api/paths/queries.ts';

	type BrowserReadProtocol = 'moq' | 'webrtc' | 'hls';
	type ReadProtocol = BrowserReadProtocol | 'rtsp' | 'rtmp' | 'srt';

	type ReadInstructions = { description: string; url: string; command: string };

	const protocolLabels = {
		moq: 'Media-over-QUIC',
		webrtc: 'WebRTC',
		rtmp: MEDIAMTX_RTMP_ENCRYPTED_ONLY ? 'RTMPS' : 'RTMP',
		rtsp: MEDIAMTX_RTSP_ENCRYPTED_ONLY ? 'RTSPS' : 'RTSP',
		hls: 'HLS',
		srt: 'SRT'
	};

	const name = $derived(page.params.name ?? '');

	const protocols = (Object.keys(protocolLabels) as ReadProtocol[]).filter((protocol) =>
		MEDIAMTX_AVAILABLE_PROTOCOLS.includes(protocol)
	);
	let protocol = $state(protocols.at(0));
	let dialog = $state<ReturnType<typeof Dialog>>();

	const isBrowserReadProtocol = (protocol: ReadProtocol): protocol is BrowserReadProtocol =>
		protocol === 'moq' || protocol === 'webrtc' || protocol === 'hls';

	const readPageURL = (protocol: BrowserReadProtocol, name: string) => `/${protocol}/${name}/`;

	const instructionsOf = (
		protocol: Exclude<ReadProtocol, BrowserReadProtocol>,
		name: string
	): ReadInstructions => {
		switch (protocol) {
			case 'rtsp': {
				const label = protocolLabels.rtsp;
				const url = `${label.toLowerCase()}://${MEDIAMTX_HOST}:${MEDIAMTX_RTSP_PORT}/${name}`;
				return {
					description: `Read with any ${label} client, for instance VLC or FFmpeg, by using this URL:`,
					url,
					command: `ffplay ${url}`
				};
			}
			case 'rtmp': {
				const label = protocolLabels.rtmp;
				const url = `${label.toLowerCase()}://${MEDIAMTX_HOST}:${MEDIAMTX_RTMP_PORT}/${name}`;
				return {
					description: `Read with any ${label} client, for instance VLC or FFmpeg, by using this URL:`,
					url,
					command: `ffplay ${url}`
				};
			}
			case 'srt': {
				const url = `srt://${MEDIAMTX_HOST}:${MEDIAMTX_SRT_PORT}?streamid=read:${name}`;
				return {
					description: 'Read with any SRT client, for instance VLC or FFmpeg, by using this URL:',
					url,
					command: `ffplay "${url}"`
				};
			}
		}
	};

	const instructions = $derived(
		protocol && !isBrowserReadProtocol(protocol) ? instructionsOf(protocol, name) : undefined
	);

	const read = () => {
		if (protocol && isBrowserReadProtocol(protocol)) {
			window.open(readPageURL(protocol, name), '_blank');
			return;
		}
		dialog?.showModal();
	};

	const pageNum = $derived(pageFromURL(page.url, 'page'));

	const path = createQuery(() => ({
		...pathsQueries.get(name),
		refetchInterval: 5_000
	}));

	const readers = createQuery(() => ({
		...pathsQueries.readers(name, pageNum, ITEMS_PER_PAGE),
		enabled: !path.isError && (path.data?.available ?? false),
		refetchInterval: 5_000
	}));
</script>

<div class="component">
	<section>
		<h2>Current readers</h2>

		{#if path.isError}
			<p>Error: {path.error.message}</p>
		{:else if !path.data}
			<p>Loading…</p>
		{:else if !path.data.available}
			<p>Stream is unavailable.</p>
		{:else if readers.isError}
			<p>Error: {readers.error.message}</p>
		{:else if readers.data}
			<Table>
				<TableHead>
					<TableRow>
						<TableHeadCol>Type</TableHeadCol>
						<TableHeadCol>ID</TableHeadCol>
						<TableHeadCol>Remote address</TableHeadCol>
						<TableHeadCol>User</TableHeadCol>
						<TableHeadCol>Outbound bytes</TableHeadCol>
						<TableHeadCol>Bitrate</TableHeadCol>
						<TableHeadCol class="actions-col">Actions</TableHeadCol>
					</TableRow>
				</TableHead>
				<TableBody>
					{#each readers.data.items as reader (reader.id)}
						<ReaderRow {reader} />
					{:else}
						<TableEmptyRow colspan={7} />
					{/each}
				</TableBody>
			</Table>
			<div class="bottom-bar">
				<Paginator page={pageNum} itemCount={readers.data.itemCount} />
			</div>
		{:else}
			<p>Loading…</p>
		{/if}
	</section>

	<section class="read">
		<h2>Read the stream</h2>

		{#if protocol}
			<p>
				<span>Protocol:</span>
				<Select bind:value={protocol}>
					{#each protocols as option (option)}
						<option value={option}>{protocolLabels[option]}</option>
					{/each}
				</Select>
			</p>
			<Button onclick={read}>Read</Button>
		{:else}
			<p>No reading protocols are available.</p>
		{/if}
	</section>
</div>

{#if protocol && instructions}
	<Dialog bind:this={dialog} title={`Read with ${protocolLabels[protocol]}`}>
		<p>{instructions.description}</p>
		<p><code>{instructions.url}</code></p>
		<p>Example:</p>
		<pre>{instructions.command}</pre>
	</Dialog>
{/if}

<style>
	:global(.actions-col) {
		width: 1px;
		white-space: nowrap;
	}
	.component {
		text-align: center;
	}
	section {
		margin-bottom: 60px;
	}
	.bottom-bar {
		display: flex;
		margin-top: 20px;
		justify-content: flex-end;
	}
	.read span {
		margin-right: 10px;
	}
</style>
