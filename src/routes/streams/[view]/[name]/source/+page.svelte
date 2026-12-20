<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Button from '#lib/components/Button.svelte';
	import Dialog from '#lib/components/Dialog.svelte';
	import Select from '#lib/components/Select.svelte';
	import SourceDetails from '#lib/components/SourceDetails.svelte';
	import {
		MEDIAMTX_AVAILABLE_PROTOCOLS,
		MEDIAMTX_HOST,
		MEDIAMTX_RTMP_ENCRYPTED_ONLY,
		MEDIAMTX_RTMP_PORT,
		MEDIAMTX_RTSP_ENCRYPTED_ONLY,
		MEDIAMTX_RTSP_PORT,
		MEDIAMTX_SRT_PORT
	} from '#lib/config.ts';
	import { pathsQueries } from '#lib/services/api/paths/queries.ts';

	type PublishProtocol = 'moq' | 'webrtc' | 'rtsp' | 'rtmp' | 'srt';

	type PublishInstructions = { description: string; url: string; command: string };

	const protocolLabels = {
		moq: 'Media-over-QUIC',
		webrtc: 'WebRTC',
		rtmp: MEDIAMTX_RTMP_ENCRYPTED_ONLY ? 'RTMPS' : 'RTMP',
		rtsp: MEDIAMTX_RTSP_ENCRYPTED_ONLY ? 'RTSPS' : 'RTSP',
		srt: 'SRT'
	};

	const name = $derived(page.params.name ?? '');

	const path = createQuery(() => ({
		...pathsQueries.get(name),
		refetchInterval: 5_000
	}));

	const protocols = (Object.keys(protocolLabels) as PublishProtocol[]).filter((protocol) =>
		MEDIAMTX_AVAILABLE_PROTOCOLS.includes(protocol)
	);
	let protocol = $state(protocols.at(0));
	let dialog = $state<ReturnType<typeof Dialog>>();

	const publishPageURL = (protocol: PublishProtocol, name: string) =>
		`/${protocol}/${name}/publish`;

	const instructionsOf = (
		protocol: Exclude<PublishProtocol, 'moq' | 'webrtc'>,
		name: string
	): PublishInstructions => {
		const label = protocolLabels[protocol];
		switch (protocol) {
			case 'rtsp': {
				const url = `${label.toLowerCase()}://${MEDIAMTX_HOST}:${MEDIAMTX_RTSP_PORT}/${name}`;
				return {
					description: `Publish with any ${label} client, for instance FFmpeg, by using this URL:`,
					url,
					command: `ffmpeg -re -i INPUT -c copy -f rtsp ${url}`
				};
			}
			case 'rtmp': {
				const url = `${label.toLowerCase()}://${MEDIAMTX_HOST}:${MEDIAMTX_RTMP_PORT}/${name}`;
				return {
					description: `Publish with any ${label} client, for instance OBS or FFmpeg, by using this URL:`,
					url,
					command: `ffmpeg -re -i INPUT -c copy -f flv ${url}`
				};
			}
			case 'srt': {
				const url = `srt://${MEDIAMTX_HOST}:${MEDIAMTX_SRT_PORT}?streamid=publish:${name}`;
				return {
					description:
						'Publish with any SRT client, for instance OBS or FFmpeg, by using this URL:',
					url,
					command: `ffmpeg -re -i INPUT -c copy -f mpegts "${url}"`
				};
			}
		}
	};

	const instructions = $derived(
		!protocol || protocol === 'moq' || protocol === 'webrtc'
			? undefined
			: instructionsOf(protocol, name)
	);

	const publish = () => {
		if (protocol === 'moq' || protocol === 'webrtc') {
			window.open(publishPageURL(protocol, name), '_blank');
			return;
		}
		dialog?.showModal();
	};
</script>

<div class="component">
	<section>
		<h2>Current source</h2>

		{#if path.isError}
			<p>Error: {path.error.message}</p>
		{:else if path.data?.source}
			<SourceDetails source={path.data.source} />
		{:else if path.data}
			No source connected.
		{:else}
			<p>Loading…</p>
		{/if}
	</section>

	<section class="publish">
		<h2>Publish the stream</h2>

		{#if protocol}
			<p>
				<span>Protocol:</span>
				<Select bind:value={protocol}>
					{#each protocols as option (option)}
						<option value={option}>{protocolLabels[option]}</option>
					{/each}
				</Select>
			</p>
			<Button onclick={publish}>Publish</Button>
		{:else}
			<p>No publishing protocols are available.</p>
		{/if}
	</section>
</div>

{#if protocol && instructions}
	<Dialog bind:this={dialog} title={`Publish with ${protocolLabels[protocol]}`}>
		<p>{instructions.description}</p>
		<p><code>{instructions.url}</code></p>
		<p>Example:</p>
		<pre>{instructions.command}</pre>
	</Dialog>
{/if}

<style>
	.component {
		text-align: center;
	}
	section {
		margin-bottom: 60px;
	}
	.publish span {
		margin-right: 10px;
	}
</style>
