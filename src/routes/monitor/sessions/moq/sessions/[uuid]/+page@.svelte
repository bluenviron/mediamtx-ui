<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { navigating } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';
	import { onDestroy } from 'svelte';

	import backIcon from '#lib/assets/icons/back.svg';
	import Actions from '#lib/components/Actions.svelte';
	import BackLink from '#lib/components/BackLink.svelte';
	import Bitrate from '#lib/components/Bitrate.svelte';
	import EntityProperty from '#lib/components/EntityProperty.svelte';
	import KickButton from '#lib/components/KickButton.svelte';
	import DateTimeRenderer from '#lib/components/renderers/DateTimeRenderer.svelte';
	import NumberRenderer from '#lib/components/renderers/NumberRenderer.svelte';
	import StreamLinkRenderer from '#lib/components/renderers/StreamLinkRenderer.svelte';
	import TextRenderer from '#lib/components/renderers/TextRenderer.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableCol from '#lib/components/TableCol.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import { moqSessionsAPI } from '#lib/services/api/moq/sessions/api.ts';
	import { moqSessionsQueries } from '#lib/services/api/moq/sessions/queries.ts';

	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const entity = createQuery(() => moqSessionsQueries.get(params.uuid));
	const data = $derived(entity.data);

	const backHref = resolve('/monitor/sessions/moq');

	let active = true;
	onDestroy(() => (active = false));

	const kickEntity = async () => {
		const id = params.uuid;
		await moqSessionsAPI.kick(id);
		if (active && params.uuid === id && !navigating.to) {
			await goto(backHref, { replace: true });
		}
	};
</script>

<div class="entity-detail-header">
	<h1>Media-over-QUIC session details - {params.uuid}</h1>
	<BackLink href={backHref} icon={backIcon}>Back to Monitor sessions</BackLink>
</div>

{#if entity.error}
	<p>Error: {entity.error.message}</p>
{:else if data}
	{#key params.uuid}
		<div class="entity-details">
			<section>
				<h2>Properties</h2>
				<Table fixedLayout>
					<colgroup>
						<col class="entity-detail-label-column" />
						<col />
					</colgroup>
					<TableHead>
						<TableRow>
							<TableHeadCol>Property</TableHeadCol>
							<TableHeadCol>Value</TableHeadCol>
						</TableRow>
					</TableHead>
					<TableBody>
						<EntityProperty name="id" value={data.id} render={TextRenderer} />
						<EntityProperty name="created" value={data.created} render={DateTimeRenderer} />
						<EntityProperty name="remoteAddr" value={data.remoteAddr} render={TextRenderer} />
						<EntityProperty name="state" value={data.state} render={TextRenderer} />
						<EntityProperty name="path" value={data.path} render={StreamLinkRenderer} />
						<EntityProperty name="query" value={data.query} render={TextRenderer} />
						<EntityProperty name="user" value={data.user} render={TextRenderer} />
						<EntityProperty name="expiresAt" value={data.expiresAt} render={DateTimeRenderer} />
						<EntityProperty name="userAgent" value={data.userAgent} render={TextRenderer} />
						<EntityProperty name="transport" value={data.transport} render={TextRenderer} />
						<EntityProperty name="version" value={data.version} render={TextRenderer} />
					</TableBody>
				</Table>
			</section>
			<section>
				<h2>Statistics</h2>
				<Table fixedLayout>
					<colgroup>
						<col class="entity-detail-label-column" />
						<col />
					</colgroup>
					<TableHead>
						<TableRow>
							<TableHeadCol>Statistic</TableHeadCol>
							<TableHeadCol>Value</TableHeadCol>
						</TableRow>
					</TableHead>
					<TableBody>
						<EntityProperty name="inboundBytes" value={data.inboundBytes} render={NumberRenderer} />
						<EntityProperty
							name="outboundBytes"
							value={data.outboundBytes}
							render={NumberRenderer}
						/>
						{#if data.inboundBytes !== undefined}
							<TableRow>
								<TableCol>Inbound bitrate</TableCol>
								<TableCol>
									<Bitrate counter={data.inboundBytes} updatedAt={entity.dataUpdatedAt} />
								</TableCol>
							</TableRow>
						{/if}
						{#if data.outboundBytes !== undefined}
							<TableRow>
								<TableCol>Outbound bitrate</TableCol>
								<TableCol>
									<Bitrate counter={data.outboundBytes} updatedAt={entity.dataUpdatedAt} />
								</TableCol>
							</TableRow>
						{/if}
					</TableBody>
				</Table>
			</section>
			<section>
				<h2>Actions</h2>
				<Actions>
					<KickButton kick={kickEntity} queryKey={moqSessionsQueries.all()} />
				</Actions>
			</section>
		</div>
	{/key}
{:else}
	<p>Loading…</p>
{/if}

<style>
	.entity-detail-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.entity-details > section + section {
		margin-top: 40px;
	}
	.entity-detail-label-column {
		width: 35%;
	}
</style>
