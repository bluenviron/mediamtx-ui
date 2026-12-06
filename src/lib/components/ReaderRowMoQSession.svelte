<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import { formatBytes } from '#lib/format.ts';
	import { moqSessionsAPI } from '#lib/services/api/moq/sessions/api.ts';
	import { moqSessionsQueries } from '#lib/services/api/moq/sessions/queries.ts';

	import Actions from './Actions.svelte';
	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import KickButton from './KickButton.svelte';
	import TableCol from './TableCol.svelte';
	import TableRow from './TableRow.svelte';

	let { id }: { id: string } = $props();

	const session = createQuery(() => moqSessionsQueries.get(id));
</script>

<TableRow>
	<TableCol>Media-over-QUIC session</TableCol>
	<TableCol>
		<ExternalLink
			href={resolve('/monitor/sessions/moq/sessions/[uuid]', { uuid: id })}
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
			<KickButton kick={() => moqSessionsAPI.kick(id)} queryKey={moqSessionsQueries.all()} />
		</Actions>
	</TableCol>
</TableRow>
