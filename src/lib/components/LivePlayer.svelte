<script lang="ts">
	import { LIVE_PROTOCOL } from '#lib/config.ts';

	let {
		name,
		muted = true,
		volume = 1
	}: { name: string; muted?: boolean; volume?: number } = $props();

	const query =
		LIVE_PROTOCOL === 'moq' ? '' : `?${new URLSearchParams({ controls: 'false', muted: 'true' })}`;
	const url = $derived(`/${LIVE_PROTOCOL}/${name}/${query}`);

	let iframe = $state<HTMLIFrameElement>();

	const applyAudio = (muted: boolean, volume: number) => {
		// with MoQ, #video is not a media element and audio is handled by the embedded page
		const video = iframe?.contentDocument?.querySelector<HTMLVideoElement>('video#video');
		if (video) {
			video.muted = muted;
			video.volume = volume;
		}
	};

	// passing the values keeps them tracked even when the page is not loaded yet
	$effect(() => applyAudio(muted, volume));
</script>

<!-- svelte-ignore a11y_missing_attribute (aria-label names the iframe without a browser tooltip) -->
<iframe
	bind:this={iframe}
	aria-label={name}
	src={url}
	allow="autoplay; fullscreen"
	onload={(event) => {
		if (event.currentTarget instanceof HTMLIFrameElement) {
			event.currentTarget.contentDocument
				?.getElementById('video')
				?.style.setProperty('background', 'transparent');
		}
		applyAudio(muted, volume);
	}}
></iframe>

<style>
	iframe {
		width: 100%;
		height: 100%;
		border: 0;
	}
</style>
