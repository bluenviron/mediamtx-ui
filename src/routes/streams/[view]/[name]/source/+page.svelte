<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Button from '#lib/components/Button.svelte';
	import Dialog from '#lib/components/Dialog.svelte';
	import Select from '#lib/components/Select.svelte';
	import SourceDetails from '#lib/components/SourceDetails.svelte';
	import {
		PUBLIC_MEDIAMTX_HOST,
		PUBLIC_MEDIAMTX_RTMP_PORT,
		PUBLIC_MEDIAMTX_RTSP_PORT,
		PUBLIC_MEDIAMTX_SRT_PORT
	} from '#lib/config.ts';
	import { pathsQueries } from '#lib/services/api/paths/queries.ts';

	type PublishProtocol = 'moq' | 'webrtc' | 'rtsp' | 'rtmp' | 'srt';

	type PublishInstructions = { description: string; url: string; command: string };

	const name = $derived(page.params.name ?? '');

	const path = createQuery(() => ({
		...pathsQueries.get(name),
		refetchInterval: 5_000
	}));

	let protocol = $state<PublishProtocol>('moq');
	let dialog = $state<ReturnType<typeof Dialog>>();

	const publishPageURL = (protocol: PublishProtocol, name: string) =>
		`/${protocol}/${name}/publish`;

	const instructionsOf = (
		protocol: Exclude<PublishProtocol, 'moq' | 'webrtc'>,
		name: string
	): PublishInstructions => {
		switch (protocol) {
			case 'rtsp': {
				const url = `rtsp://${PUBLIC_MEDIAMTX_HOST}:${PUBLIC_MEDIAMTX_RTSP_PORT}/${name}`;
				return {
					description: 'Publish with any RTSP client, for instance FFmpeg, by using this URL:',
					url,
					command: `ffmpeg -re -i INPUT -c copy -f rtsp ${url}`
				};
			}
			case 'rtmp': {
				const url = `rtmp://${PUBLIC_MEDIAMTX_HOST}:${PUBLIC_MEDIAMTX_RTMP_PORT}/${name}`;
				return {
					description:
						'Publish with any RTMP client, for instance OBS or FFmpeg, by using this URL:',
					url,
					command: `ffmpeg -re -i INPUT -c copy -f flv ${url}`
				};
			}
			case 'srt': {
				const url = `srt://${PUBLIC_MEDIAMTX_HOST}:${PUBLIC_MEDIAMTX_SRT_PORT}?streamid=publish:${name}`;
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
		protocol === 'moq' || protocol === 'webrtc' ? undefined : instructionsOf(protocol, name)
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
	<h2>Current source</h2>

	<div class="current">
		{#if path.isError}
			<p>Error: {path.error.message}</p>
		{:else if path.data?.source}
			<SourceDetails source={path.data.source} />
		{:else if path.data}
			No source connected.
		{:else}
			<p>Loading…</p>
		{/if}
	</div>

	<h2>Publish the stream</h2>

	<div class="publish">
		<p>
			<span>Protocol:</span>
			<Select bind:value={protocol}>
				<option value="moq">Media-over-QUIC</option>
				<option value="webrtc">WebRTC</option>
				<option value="rtmp">RTMP</option>
				<option value="rtsp">RTSP</option>
				<option value="srt">SRT</option>
			</Select>
		</p>
		<Button onclick={publish}>Publish</Button>
	</div>
</div>

{#if instructions}
	<Dialog bind:this={dialog} title={`Publish with ${protocol.toUpperCase()}`}>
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
	.current {
		margin-bottom: 80px;
	}
	.publish span {
		margin-right: 10px;
	}
</style>
