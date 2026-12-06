<script lang="ts">
	import type { PathReader } from '#lib/services/api/paths/types.ts';

	import ReaderRowHLSSession from './ReaderRowHLSSession.svelte';
	import ReaderRowMoQSession from './ReaderRowMoQSession.svelte';
	import ReaderRowRTMPConn from './ReaderRowRTMPConn.svelte';
	import ReaderRowRTMPSConn from './ReaderRowRTMPSConn.svelte';
	import ReaderRowRTSPSession from './ReaderRowRTSPSession.svelte';
	import ReaderRowRTSPSSession from './ReaderRowRTSPSSession.svelte';
	import ReaderRowSRTConn from './ReaderRowSRTConn.svelte';
	import ReaderRowWebRTCSession from './ReaderRowWebRTCSession.svelte';

	let { reader }: { reader: PathReader } = $props();
</script>

{#if reader.type === 'hlsSession'}
	<ReaderRowHLSSession id={reader.id} />
{:else if reader.type === 'moqSession'}
	<ReaderRowMoQSession id={reader.id} />
{:else if reader.type === 'rtmpConn'}
	<ReaderRowRTMPConn id={reader.id} />
{:else if reader.type === 'rtmpsConn'}
	<ReaderRowRTMPSConn id={reader.id} />
{:else if reader.type === 'rtspSession'}
	<ReaderRowRTSPSession id={reader.id} />
{:else if reader.type === 'rtspsSession'}
	<ReaderRowRTSPSSession id={reader.id} />
{:else if reader.type === 'srtConn'}
	<ReaderRowSRTConn id={reader.id} />
{:else if reader.type === 'webRTCSession'}
	<ReaderRowWebRTCSession id={reader.id} />
{/if}
