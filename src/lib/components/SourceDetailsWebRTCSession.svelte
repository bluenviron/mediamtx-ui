<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import { formatBytes } from '#lib/format.ts';
	import { pathTypeLabel } from '#lib/pathTypeLabel.ts';
	import { webrtcSessionsAPI } from '#lib/services/api/webrtc/sessions/api.ts';
	import { webrtcSessionsQueries } from '#lib/services/api/webrtc/sessions/queries.ts';

	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import KickButton from './KickButton.svelte';
	import SourceDetailsKey from './SourceDetailsKey.svelte';
	import SourceDetailsTable from './SourceDetailsTable.svelte';
	import SourceDetailsValue from './SourceDetailsValue.svelte';

	let { id }: { id: string } = $props();

	const type = 'webRTCSession';
	const session = createQuery(() => webrtcSessionsQueries.get(id));
</script>

<SourceDetailsTable>
	<SourceDetailsKey>Type</SourceDetailsKey>
	<SourceDetailsValue>{pathTypeLabel(type)}</SourceDetailsValue>
	<SourceDetailsKey>ID</SourceDetailsKey>
	<SourceDetailsValue>
		{#if id}
			<ExternalLink
				href={resolve('/monitor/sessions/webrtc/sessions/[uuid]', { uuid: id })}
				label={id}
			/>
		{/if}
	</SourceDetailsValue>
	<SourceDetailsKey>Remote address</SourceDetailsKey>
	<SourceDetailsValue>{session.data?.remoteAddr ?? '-'}</SourceDetailsValue>
	<SourceDetailsKey>User</SourceDetailsKey>
	<SourceDetailsValue>{session.data?.user || '-'}</SourceDetailsValue>
	{#if session.data}
		<SourceDetailsKey>Inbound bytes</SourceDetailsKey>
		<SourceDetailsValue>{formatBytes(session.data.inboundBytes)}</SourceDetailsValue>
		<SourceDetailsKey>Inbound bitrate</SourceDetailsKey>
		<SourceDetailsValue>
			<Bitrate counter={session.data.inboundBytes} updatedAt={session.dataUpdatedAt} />
		</SourceDetailsValue>
	{/if}
	<SourceDetailsKey>Actions</SourceDetailsKey>
	<SourceDetailsValue>
		<KickButton kick={() => webrtcSessionsAPI.kick(id)} queryKey={webrtcSessionsQueries.all()} />
	</SourceDetailsValue>
</SourceDetailsTable>
