<script lang="ts">
	import type { PathSource } from '#lib/services/api/paths/types.ts';

	import SourceDetailsMoQSession from './SourceDetailsMoQSession.svelte';
	import SourceDetailsRTMPConn from './SourceDetailsRTMPConn.svelte';
	import SourceDetailsRTMPSConn from './SourceDetailsRTMPSConn.svelte';
	import SourceDetailsRTSPSession from './SourceDetailsRTSPSession.svelte';
	import SourceDetailsRTSPSSession from './SourceDetailsRTSPSSession.svelte';
	import SourceDetailsSRTConn from './SourceDetailsSRTConn.svelte';
	import SourceDetailsWebRTCSession from './SourceDetailsWebRTCSession.svelte';

	let { source }: { source: PathSource } = $props();
</script>

{#if source.type === 'moqSession'}
	<SourceDetailsMoQSession id={source.id} />
{:else if source.type === 'rtmpConn'}
	<SourceDetailsRTMPConn id={source.id} />
{:else if source.type === 'rtmpsConn'}
	<SourceDetailsRTMPSConn id={source.id} />
{:else if source.type === 'rtspSession'}
	<SourceDetailsRTSPSession id={source.id} />
{:else if source.type === 'rtspsSession'}
	<SourceDetailsRTSPSSession id={source.id} />
{:else if source.type === 'srtConn'}
	<SourceDetailsSRTConn id={source.id} />
{:else if source.type === 'webRTCSession'}
	<SourceDetailsWebRTCSession id={source.id} />
{/if}
