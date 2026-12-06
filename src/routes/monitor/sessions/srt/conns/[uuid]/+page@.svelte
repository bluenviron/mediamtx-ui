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
	import { srtConnsAPI } from '#lib/services/api/srt/conns/api.ts';
	import { srtConnsQueries } from '#lib/services/api/srt/conns/queries.ts';

	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const entity = createQuery(() => srtConnsQueries.get(params.uuid));
	const data = $derived(entity.data);

	const backHref = resolve('/monitor/sessions/srt');

	let active = true;
	onDestroy(() => (active = false));

	const kickEntity = async () => {
		const id = params.uuid;
		await srtConnsAPI.kick(id);
		if (active && params.uuid === id && !navigating.to) {
			await goto(backHref, { replace: true });
		}
	};
</script>

<div class="entity-detail-header">
	<h1>SRT connection details - {params.uuid}</h1>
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
						<EntityProperty name="packetsSent" value={data.packetsSent} render={NumberRenderer} />
						<EntityProperty
							name="packetsReceived"
							value={data.packetsReceived}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsSentUnique"
							value={data.packetsSentUnique}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedUnique"
							value={data.packetsReceivedUnique}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsSendLoss"
							value={data.packetsSendLoss}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedLoss"
							value={data.packetsReceivedLoss}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsRetrans"
							value={data.packetsRetrans}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedRetrans"
							value={data.packetsReceivedRetrans}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsSentACK"
							value={data.packetsSentACK}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedACK"
							value={data.packetsReceivedACK}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsSentNAK"
							value={data.packetsSentNAK}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedNAK"
							value={data.packetsReceivedNAK}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsSentKM"
							value={data.packetsSentKM}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedKM"
							value={data.packetsReceivedKM}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="usSndDuration"
							value={data.usSndDuration}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedBelated"
							value={data.packetsReceivedBelated}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsSendDrop"
							value={data.packetsSendDrop}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedDrop"
							value={data.packetsReceivedDrop}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedUndecrypt"
							value={data.packetsReceivedUndecrypt}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesReceived"
							value={data.bytesReceived}
							render={NumberRenderer}
						/>
						<EntityProperty name="bytesSent" value={data.bytesSent} render={NumberRenderer} />
						<EntityProperty
							name="bytesSentUnique"
							value={data.bytesSentUnique}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesReceivedUnique"
							value={data.bytesReceivedUnique}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesReceivedLoss"
							value={data.bytesReceivedLoss}
							render={NumberRenderer}
						/>
						<EntityProperty name="bytesRetrans" value={data.bytesRetrans} render={NumberRenderer} />
						<EntityProperty
							name="bytesReceivedRetrans"
							value={data.bytesReceivedRetrans}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesReceivedBelated"
							value={data.bytesReceivedBelated}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesSendDrop"
							value={data.bytesSendDrop}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesReceivedDrop"
							value={data.bytesReceivedDrop}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesReceivedUndecrypt"
							value={data.bytesReceivedUndecrypt}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="usPacketsSendPeriod"
							value={data.usPacketsSendPeriod}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsFlowWindow"
							value={data.packetsFlowWindow}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsFlightSize"
							value={data.packetsFlightSize}
							render={NumberRenderer}
						/>
						<EntityProperty name="msRTT" value={data.msRTT} render={NumberRenderer} />
						<EntityProperty name="mbpsSendRate" value={data.mbpsSendRate} render={NumberRenderer} />
						<EntityProperty
							name="mbpsReceiveRate"
							value={data.mbpsReceiveRate}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="mbpsLinkCapacity"
							value={data.mbpsLinkCapacity}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesAvailSendBuf"
							value={data.bytesAvailSendBuf}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesAvailReceiveBuf"
							value={data.bytesAvailReceiveBuf}
							render={NumberRenderer}
						/>
						<EntityProperty name="mbpsMaxBW" value={data.mbpsMaxBW} render={NumberRenderer} />
						<EntityProperty name="byteMSS" value={data.byteMSS} render={NumberRenderer} />
						<EntityProperty
							name="packetsSendBuf"
							value={data.packetsSendBuf}
							render={NumberRenderer}
						/>
						<EntityProperty name="bytesSendBuf" value={data.bytesSendBuf} render={NumberRenderer} />
						<EntityProperty name="msSendBuf" value={data.msSendBuf} render={NumberRenderer} />
						<EntityProperty
							name="msSendTsbPdDelay"
							value={data.msSendTsbPdDelay}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceiveBuf"
							value={data.packetsReceiveBuf}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="bytesReceiveBuf"
							value={data.bytesReceiveBuf}
							render={NumberRenderer}
						/>
						<EntityProperty name="msReceiveBuf" value={data.msReceiveBuf} render={NumberRenderer} />
						<EntityProperty
							name="msReceiveTsbPdDelay"
							value={data.msReceiveTsbPdDelay}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReorderTolerance"
							value={data.packetsReorderTolerance}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedAvgBelatedTime"
							value={data.packetsReceivedAvgBelatedTime}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsSendLossRate"
							value={data.packetsSendLossRate}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="packetsReceivedLossRate"
							value={data.packetsReceivedLossRate}
							render={NumberRenderer}
						/>
						<EntityProperty
							name="outboundFramesDiscarded"
							value={data.outboundFramesDiscarded}
							render={NumberRenderer}
						/>
						{#if data.bytesReceived !== undefined}
							<TableRow>
								<TableCol>Inbound bitrate</TableCol>
								<TableCol>
									<Bitrate counter={data.bytesReceived} updatedAt={entity.dataUpdatedAt} />
								</TableCol>
							</TableRow>
						{/if}
						{#if data.bytesSent !== undefined}
							<TableRow>
								<TableCol>Outbound bitrate</TableCol>
								<TableCol>
									<Bitrate counter={data.bytesSent} updatedAt={entity.dataUpdatedAt} />
								</TableCol>
							</TableRow>
						{/if}
					</TableBody>
				</Table>
			</section>
			<section>
				<h2>Actions</h2>
				<Actions>
					<KickButton kick={kickEntity} queryKey={srtConnsQueries.all()} />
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
