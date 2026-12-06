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

	let { id }: { id: string } = $props();

	const type = 'rtspsSession';
	const session = createQuery(() => rtspsSessionsQueries.get(id));
</script>

<dl>
	<dt>Type</dt>
	<dd>{pathTypeLabel(type)}</dd>
	<dt>ID</dt>
	<dd>
		{#if id}
			<ExternalLink
				href={resolve('/monitor/sessions/rtsps/sessions/[uuid]', { uuid: id })}
				label={id}
			/>
		{/if}
	</dd>
	<dt>Remote address</dt>
	<dd>{session.data?.remoteAddr ?? '-'}</dd>
	<dt>User</dt>
	<dd>{session.data?.user || '-'}</dd>
	{#if session.data}
		<dt>Inbound bytes</dt>
		<dd>{formatBytes(session.data.inboundBytes)}</dd>
		<dt>Inbound bitrate</dt>
		<dd><Bitrate counter={session.data.inboundBytes} updatedAt={session.dataUpdatedAt} /></dd>
	{/if}
	<dt>Actions</dt>
	<dd>
		<KickButton kick={() => rtspsSessionsAPI.kick(id)} queryKey={rtspsSessionsQueries.all()} />
	</dd>
</dl>

<style>
	dl {
		display: grid;
		grid-template-columns: max-content max-content;
		gap: 8px 20px;
		justify-content: center;
		margin: 0;
		text-align: left;
	}
	dt {
		font-weight: bold;
	}
	dd {
		margin: 0;
	}
</style>
