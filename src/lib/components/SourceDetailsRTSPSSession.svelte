<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import { formatBytes } from '#lib/format.ts';
	import { pathTypeLabel } from '#lib/pathTypeLabel.ts';
	import { rtspsSessionsAPI } from '#lib/services/api/rtsps/sessions/api.ts';
	import { rtspsSessionsQueries } from '#lib/services/api/rtsps/sessions/queries.ts';

	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import KickButton from './KickButton.svelte';
	import SourceDetailsKey from './SourceDetailsKey.svelte';
	import SourceDetailsTable from './SourceDetailsTable.svelte';
	import SourceDetailsValue from './SourceDetailsValue.svelte';

	let { id }: { id: string } = $props();

	const type = 'rtspsSession';
	const session = createQuery(() => rtspsSessionsQueries.get(id));
</script>

<SourceDetailsTable>
	<SourceDetailsKey>Type</SourceDetailsKey>
	<SourceDetailsValue>{pathTypeLabel(type)}</SourceDetailsValue>
	<SourceDetailsKey>ID</SourceDetailsKey>
	<SourceDetailsValue>
		{#if id}
			<ExternalLink
				href={resolve('/monitor/sessions/rtsps/sessions/[uuid]', { uuid: id })}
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
		<KickButton kick={() => rtspsSessionsAPI.kick(id)} queryKey={rtspsSessionsQueries.all()} />
	</SourceDetailsValue>
</SourceDetailsTable>
