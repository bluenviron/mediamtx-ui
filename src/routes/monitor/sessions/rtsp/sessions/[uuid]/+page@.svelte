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
	import StreamLinkRenderer from '#lib/components/renderers/StreamLinkRenderer.svelte';
	import TextRenderer from '#lib/components/renderers/TextRenderer.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableCol from '#lib/components/TableCol.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import { rtspSessionsAPI } from '#lib/services/api/rtsp/sessions/api.ts';
	import { rtspSessionsQueries } from '#lib/services/api/rtsp/sessions/queries.ts';

	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const entity = createQuery(() => rtspSessionsQueries.get(params.uuid));
	const data = $derived(entity.data);

	const backHref = resolve('/monitor/sessions/rtsp');

	let active = true;
	onDestroy(() => (active = false));

	const kickEntity = async () => {
		const id = params.uuid;
		await rtspSessionsAPI.kick(id);
		if (active && params.uuid === id && !navigating.to) {
			await goto(backHref, { replace: true });
		}
	};
</script>

<div class="entity-detail-header">
	<h1>RTSP session details - {params.uuid}</h1>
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
						<EntityProperty
							name="transportProtocol"
							value={data.transportProtocol}
							render={TextRenderer}
						/>
						<EntityProperty
							name="transportProfile"
							value={data.transportProfile}
							render={TextRenderer}
						/>
						{#if data.conns !== undefined}
							<TableRow>
								<TableCol>conns</TableCol>
								<TableCol>
									{#each data.conns ?? [] as id, index (id)}
										{index > 0 ? ', ' : ''}<MonitorEntityLink
											href={resolve('/monitor/sessions/rtsp/conns/[uuid]', { uuid: id })}
											{id}
										/>
									{:else}
										-
									{/each}
								</TableCol>
							</TableRow>
						{/if}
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
							name="inboundRTPPackets"
							value={data.inboundRTPPackets}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="inboundRTPPacketsLost"
							value={data.inboundRTPPacketsLost}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="inboundRTPPacketsInError"
							value={data.inboundRTPPacketsInError}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="inboundRTPPacketsJitter"
							value={data.inboundRTPPacketsJitter}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="inboundRTCPPackets"
							value={data.inboundRTCPPackets}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="inboundRTCPPacketsInError"
							value={data.inboundRTCPPacketsInError}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="outboundBytes"
							value={data.outboundBytes}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="outboundRTPPackets"
							value={data.outboundRTPPackets}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="outboundRTPPacketsReportedLost"
							value={data.outboundRTPPacketsReportedLost}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="outboundRTPPacketsDiscarded"
							value={data.outboundRTPPacketsDiscarded}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="outboundRTCPPackets"
							value={data.outboundRTCPPackets}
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
					<KickButton kick={kickEntity} queryKey={rtspSessionsQueries.all()} />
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
