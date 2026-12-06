<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import { formatBytes } from '#lib/format.ts';
	import { rtmpConnsAPI } from '#lib/services/api/rtmp/conns/api.ts';
	import { rtmpConnsQueries } from '#lib/services/api/rtmp/conns/queries.ts';

	import Actions from './Actions.svelte';
	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import KickButton from './KickButton.svelte';
	import TableCol from './TableCol.svelte';
	import TableRow from './TableRow.svelte';

	let { id }: { id: string } = $props();

	const session = createQuery(() => rtmpConnsQueries.get(id));
</script>

<TableRow>
	<TableCol>RTMP connection</TableCol>
	<TableCol>
		<ExternalLink href={resolve('/monitor/sessions/rtmp/conns/[uuid]', { uuid: id })} label={id} />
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
			<KickButton kick={() => rtmpConnsAPI.kick(id)} queryKey={rtmpConnsQueries.all()} />
		</Actions>
	</TableCol>
</TableRow>
