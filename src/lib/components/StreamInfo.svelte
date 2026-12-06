<script lang="ts">
	import { resolve } from '$app/paths';

	import type { Path, PathTrackCodecProps } from '#lib/services/api/paths/types.ts';

	import availableIcon from '#lib/assets/icons/available.svg';
	import offlineIcon from '#lib/assets/icons/offline.svg';
	import onlineIcon from '#lib/assets/icons/online.svg';
	import { formatBytes } from '#lib/format.ts';
	import { pathTypeLabel } from '#lib/pathTypeLabel.ts';

	import Bitrate from './Bitrate.svelte';
	import ExternalLink from './ExternalLink.svelte';

	let {
		path,
		error,
		updatedAt
	}: { path: Path | undefined; error: Error | null; updatedAt: number } = $props();

	const formatCodecProps = (props: PathTrackCodecProps | null) =>
		props
			? ` (${Object.entries(props)
					.map(([key, value]) => `${key}: ${value}`)
					.join(', ')})`
			: '';

	const fmtTime = (t: string | null | undefined) => (t ? new Date(t).toLocaleString() : '-');
</script>

<aside>
	{#if error}
		<p>Error: {error.message}</p>
	{:else if path}
		<section>
			{#if path.available}
				<p><img src={availableIcon} alt="" />Available since {fmtTime(path.availableTime)}</p>
			{:else}
				<p><img src={offlineIcon} alt="" />Unavailable</p>
			{/if}
			{#if path.online}
				<p><img src={onlineIcon} alt="" />Online since {fmtTime(path.onlineTime)}</p>
			{:else}
				<p><img src={offlineIcon} alt="" />Offline</p>
			{/if}
		</section>

		<section>
			Tracks

			<ul>
				{#each path.tracks2 as track, i (i)}
					<li>
						{track.codec}{formatCodecProps(track.codecProps)}
					</li>
				{/each}
			</ul>
		</section>

		<section>
			<p>Inbound bytes: {formatBytes(path.inboundBytes)}</p>
			<p>Outbound bytes: {formatBytes(path.outboundBytes)}</p>
			<p>Inbound bitrate: <Bitrate counter={path.inboundBytes} {updatedAt} /></p>
			<p>Outbound bitrate: <Bitrate counter={path.outboundBytes} {updatedAt} /></p>
		</section>

		<section>
			{#if path.source}
				<p>Source: {pathTypeLabel(path.source.type)}</p>
			{/if}

			<p>Readers: {path.readerCount}</p>

			{#if path.forwardDestCount > 0}
				<p>Forward destinations: {path.forwardDestCount}</p>
			{/if}
		</section>

		<section>
			<p>
				Path Configuration:
				<ExternalLink
					href={resolve('/conf/paths/[name]', { name: encodeURIComponent(path.confName) })}
					label={path.confName}
				/>
			</p>
		</section>
	{:else}
		<p>Loading…</p>
	{/if}
</aside>

<style>
	aside {
		width: 350px;
		flex-shrink: 0;
		padding-left: 20px;
	}
	p > img {
		width: 16px;
		height: 16px;
		vertical-align: middle;
		margin-right: 6px;
	}
	ul {
		list-style: none;
		padding-left: 0;
	}
	li {
		border-left: 1px solid #ccc;
		padding-left: 10px;
	}
	section:not(:last-child) {
		border-bottom: 1px solid #ccc;
		margin-bottom: 40px;
		padding-bottom: 20px;
	}
</style>
