<script lang="ts">
	import { resolve } from '$app/paths';
	import { createQuery } from '@tanstack/svelte-query';

	import { formatBytes } from '#lib/format.ts';
	import { srtConnsAPI } from '#lib/services/api/srt/conns/api.ts';
	import { srtConnsQueries } from '#lib/services/api/srt/conns/queries.ts';

	import Actions from './Actions.svelte';
	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import KickButton from './KickButton.svelte';
	import TableCol from './TableCol.svelte';
	import TableRow from './TableRow.svelte';

	let { id }: { id: string } = $props();

	const session = createQuery(() => srtConnsQueries.get(id));
</script>

<TableRow>
	<TableCol>SRT connection</TableCol>
	<TableCol>
		<ExternalLink href={resolve('/monitor/sessions/srt/conns/[uuid]', { uuid: id })} label={id} />
	</TableCol>
	<TableCol>{session.data?.remoteAddr ?? '-'}</TableCol>
	<TableCol>{session.data?.user || '-'}</TableCol>
	<TableCol>{session.data ? formatBytes(session.data.bytesSent) : '-'}</TableCol>
	<TableCol>
		{#if session.data}
			<Bitrate counter={session.data.bytesSent} updatedAt={session.dataUpdatedAt} />
		{:else}
			-
		{/if}
	</TableCol>
	<TableCol class="actions-col">
		<Actions>
			<KickButton kick={() => srtConnsAPI.kick(id)} queryKey={srtConnsQueries.all()} />
		</Actions>
	</TableCol>
</TableRow>
