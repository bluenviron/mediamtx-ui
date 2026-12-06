<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import { formatBytes } from '#lib/format.ts';
	import { rtmpsConnsAPI } from '#lib/services/api/rtmps/conns/api.ts';
	import { rtmpsConnsQueries } from '#lib/services/api/rtmps/conns/queries.ts';

	import Actions from './Actions.svelte';
	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import KickButton from './KickButton.svelte';
	import TableCol from './TableCol.svelte';
	import TableRow from './TableRow.svelte';

	let { id }: { id: string } = $props();

	const session = createQuery(() => rtmpsConnsQueries.get(id));
</script>

<TableRow>
	<TableCol>RTMPS connection</TableCol>
	<TableCol>
		<ExternalLink href={resolve('/monitor/sessions/rtmps/conns/[uuid]', { uuid: id })} label={id} />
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
			<KickButton kick={() => rtmpsConnsAPI.kick(id)} queryKey={rtmpsConnsQueries.all()} />
		</Actions>
	</TableCol>
</TableRow>
