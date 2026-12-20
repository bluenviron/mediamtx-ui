<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import { formatBytes } from '#lib/format.ts';
	import { pathTypeLabel } from '#lib/pathTypeLabel.ts';
	import { srtConnsAPI } from '#lib/services/api/srt/conns/api.ts';
	import { srtConnsQueries } from '#lib/services/api/srt/conns/queries.ts';

	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import KickButton from './KickButton.svelte';
	import SourceDetailsKey from './SourceDetailsKey.svelte';
	import SourceDetailsTable from './SourceDetailsTable.svelte';
	import SourceDetailsValue from './SourceDetailsValue.svelte';

	let { id }: { id: string } = $props();

	const type = 'srtConn';
	const session = createQuery(() => srtConnsQueries.get(id));
</script>

<SourceDetailsTable>
	<SourceDetailsKey>Type</SourceDetailsKey>
	<SourceDetailsValue>{pathTypeLabel(type)}</SourceDetailsValue>
	<SourceDetailsKey>ID</SourceDetailsKey>
	<SourceDetailsValue>
		{#if id}
			<ExternalLink href={resolve('/monitor/sessions/srt/conns/[uuid]', { uuid: id })} label={id} />
		{/if}
	</SourceDetailsValue>
	<SourceDetailsKey>Remote address</SourceDetailsKey>
	<SourceDetailsValue>{session.data?.remoteAddr ?? '-'}</SourceDetailsValue>
	<SourceDetailsKey>User</SourceDetailsKey>
	<SourceDetailsValue>{session.data?.user || '-'}</SourceDetailsValue>
	{#if session.data}
		<SourceDetailsKey>Inbound bytes</SourceDetailsKey>
		<SourceDetailsValue>{formatBytes(session.data.bytesReceived)}</SourceDetailsValue>
		<SourceDetailsKey>Inbound bitrate</SourceDetailsKey>
		<SourceDetailsValue>
			<Bitrate counter={session.data.bytesReceived} updatedAt={session.dataUpdatedAt} />
		</SourceDetailsValue>
	{/if}
	<SourceDetailsKey>Actions</SourceDetailsKey>
	<SourceDetailsValue>
		<KickButton kick={() => srtConnsAPI.kick(id)} queryKey={srtConnsQueries.all()} />
	</SourceDetailsValue>
</SourceDetailsTable>
