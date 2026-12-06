<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import { formatBytes } from '#lib/format.ts';
	import { webrtcSessionsAPI } from '#lib/services/api/webrtc/sessions/api.ts';
	import { webrtcSessionsQueries } from '#lib/services/api/webrtc/sessions/queries.ts';

	import Actions from './Actions.svelte';
	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import KickButton from './KickButton.svelte';
	import TableCol from './TableCol.svelte';
	import TableRow from './TableRow.svelte';

	let { id }: { id: string } = $props();

	const session = createQuery(() => webrtcSessionsQueries.get(id));
</script>

<TableRow>
	<TableCol>WebRTC session</TableCol>
	<TableCol>
		<ExternalLink
			href={resolve('/monitor/sessions/webrtc/sessions/[uuid]', { uuid: id })}
			label={id}
		/>
	</TableCol>
	<TableCol>{session.data?.remoteAddr ?? '-'}</TableCol>
	<TableCol>{session.data?.user || '-'}</TableCol>
	<TableCol>{session.data ? formatBytes(session.data.outboundBytes) : '-'}</TableCol>
	<TableCol>
		{#if session.data}
			<Bitrate counter={session.data.outboundBytes} updatedAt={session.dataUpdatedAt} />
		{:else}
			-
		{/if}
	</TableCol>
	<TableCol class="actions-col">
		<Actions>
			<KickButton kick={() => webrtcSessionsAPI.kick(id)} queryKey={webrtcSessionsQueries.all()} />
		</Actions>
	</TableCol>
</TableRow>
