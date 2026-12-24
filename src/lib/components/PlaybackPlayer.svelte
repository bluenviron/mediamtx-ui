<script lang="ts">
	import { playbackAPI } from '#lib/services/playback/api.ts';

	const CHUNK_SECONDS = 300;
	const FORMAT = 'mp4';

	let {
		name,
		start,
		position,
		paused,
		playbackRate,
		muted,
		volume,
		onEnded,
		onError,
		onProgress
	}: {
		name: string;
		start: Date;
		position: Date;
		paused: boolean;
		playbackRate: number;
		muted: boolean;
		volume: number;
		onEnded: (elapsedSeconds: number) => void;
		onError: () => void;
		onProgress: (elapsedSeconds: number) => void;
	} = $props();

	const src = $derived(playbackAPI.getURL(name, start, CHUNK_SECONDS, FORMAT));

	let video = $state<HTMLVideoElement>();

	$effect(() => {
		if (video) {
			video.playbackRate = playbackRate;
		}
	});

	$effect(() => {
		if (video) {
			video.volume = volume;
		}
	});

	$effect(() => {
		if (!video) {
			return;
		}
		if (paused) {
			video.pause();
		} else {
			video.play().catch(() => {});
		}
	});
</script>

<div class="component">
	<!-- the key forces a new request when the selection changes -->
	{#key src}
		<video
			bind:this={video}
			{src}
			autoplay
			{muted}
			onended={(event) => onEnded(event.currentTarget.currentTime)}
			onerror={onError}
			ontimeupdate={(event) => onProgress(event.currentTarget.currentTime)}
		></video>
	{/key}
	<div class="playback-bar">
		<span>{position.toLocaleString()}</span>
	</div>
</div>

<style>
	.component {
		position: relative;
		height: 100%;
	}
	video {
		height: 100%;
		width: 100%;
	}
	.playback-bar {
		position: absolute;
		top: 0;
		left: 0;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 20px;
		color: white;
		background: rgba(0, 0, 0, 0.5);
		pointer-events: none;
	}
</style>
