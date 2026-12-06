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
	import MonitorEntityLink from '#lib/components/MonitorEntityLink.svelte';
	import DateTimeRenderer from '#lib/components/renderers/DateTimeRenderer.svelte';
	import NumberRenderer from '#lib/components/renderers/NumberRenderer.svelte';
	import TextRenderer from '#lib/components/renderers/TextRenderer.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableCol from '#lib/components/TableCol.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import { rtspConnsAPI } from '#lib/services/api/rtsp/conns/api.ts';
	import { rtspConnsQueries } from '#lib/services/api/rtsp/conns/queries.ts';

	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const entity = createQuery(() => rtspConnsQueries.get(params.uuid));
	const data = $derived(entity.data);

	const backHref = resolve('/monitor/sessions/rtsp');

	let active = true;
	onDestroy(() => (active = false));

	const kickEntity = async () => {
		const id = params.uuid;
		await rtspConnsAPI.kick(id);
		if (active && params.uuid === id && !navigating.to) {
			await goto(backHref, { replace: true });
		}
	};
</script>

<div class="entity-detail-header">
	<h1>RTSP connection details - {params.uuid}</h1>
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
						<TableRow>
							<TableCol>session</TableCol>
							<TableCol>
								{#if data.session}
									<MonitorEntityLink
										href={resolve('/monitor/sessions/rtsp/sessions/[uuid]', { uuid: data.session })}
										id={data.session}
									/>
								{:else}
									-
								{/if}
							</TableCol>
						</TableRow>
						<EntityProperty name="tunnel" value={data.tunnel} render={TextRenderer} />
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
					<KickButton kick={kickEntity} queryKey={rtspConnsQueries.all()} />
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
