<script lang="ts">
	import fullscreenExitIcon from '#lib/assets/icons/fullscreen-exit.svg';
	import fullscreenEnterIcon from '#lib/assets/icons/fullscreen.svg';
	import LivePlayer from '#lib/components/LivePlayer.svelte';
	import PlaybackPlayer from '#lib/components/PlaybackPlayer.svelte';
	import Tooltip from '#lib/components/Tooltip.svelte';
	import VolumeControl from '#lib/components/VolumeControl.svelte';
	import { LIVE_PROTOCOL } from '#lib/config.ts';

	let {
		name,
		playbackStart,
		playbackPosition,
		paused,
		playbackRate,
		onEnded,
		onError,
		onProgress
	}: {
		name: string;
		playbackStart: Date | null;
		playbackPosition: Date | null;
		paused: boolean;
		playbackRate: number;
		onEnded: (elapsedSeconds: number) => void;
		onError: () => void;
		onProgress: (elapsedSeconds: number) => void;
	} = $props();

	let container = $state<HTMLDivElement>();
	let isFullscreen = $state(false);
	let muted = $state(true);
	let volume = $state(1);
	const isPlayback = $derived(playbackStart !== null && playbackPosition !== null);
	const fullscreenLabel = $derived(isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen');

	const updateFullscreen = () => {
		isFullscreen = document.fullscreenElement === container;
	};

	const toggleFullscreen = () => {
		if (document.fullscreenElement === container) {
			document.exitFullscreen();
		} else {
			container?.requestFullscreen();
		}
	};
</script>

<svelte:document onfullscreenchange={updateFullscreen} />

<div class="video" bind:this={container}>
	{#if playbackStart !== null && playbackPosition !== null}
		<PlaybackPlayer
			{name}
			start={playbackStart}
			position={playbackPosition}
			{paused}
			{playbackRate}
			{muted}
			{volume}
			{onEnded}
			{onError}
			{onProgress}
		/>
	{:else}
		<LivePlayer {name} {muted} {volume} />
	{/if}
	<!-- the MoQ page provides its own unmute button -->
	{#if isPlayback || LIVE_PROTOCOL !== 'moq'}
		<VolumeControl bind:muted bind:volume />
	{/if}
	<Tooltip text={fullscreenLabel} class="fullscreen-tooltip">
		<button
			class="fullscreen"
			type="button"
			aria-label={fullscreenLabel}
			onclick={toggleFullscreen}
		>
			<img src={isFullscreen ? fullscreenExitIcon : fullscreenEnterIcon} alt="" />
		</button>
	</Tooltip>
</div>

<style>
	.video {
		position: relative;
		flex: 1 1 0;
		min-height: 0;
		background: black;
	}
	.video > :global(.fullscreen-tooltip) {
		position: absolute;
		bottom: 0;
		right: 0;
	}
	.fullscreen {
		appearance: none;
		height: 60px;
		width: 60px;
		border: 0;
		cursor: pointer;
		padding: 8px;
		border-radius: 4px 0 0 0;
		background: rgba(0, 0, 0, 0.8);
	}
	.fullscreen:hover {
		background: rgba(32, 32, 32, 0.8);
	}
	.fullscreen img {
		width: 100%;
		height: 100%;
	}
</style>
