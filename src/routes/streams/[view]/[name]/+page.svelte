<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Recordings from '#lib/components/Recordings.svelte';
	import StreamInfo from '#lib/components/StreamInfo.svelte';
	import Video from '#lib/components/Video.svelte';
	import { pathsQueries } from '#lib/services/api/paths/queries.ts';

	const name = $derived(page.params.name ?? '');

	let playbackStart = $state<Date | null>(null);
	let elapsedSeconds = $state(0);
	let paused = $state(false);
	let recordingsExhausted = $state(false);
	let isContinuation = false;
	let playbackRate = $state(1);

	const playbackPosition = $derived(
		playbackStart === null ? null : new Date(playbackStart.getTime() + elapsedSeconds * 1000)
	);

	const startPlayback = (start: Date, startPaused = false) => {
		elapsedSeconds = 0;
		paused = startPaused;
		recordingsExhausted = false;
		playbackStart = start;
	};

	const selectPlayback = (start: Date, startPaused = false) => {
		isContinuation = false;
		startPlayback(start, startPaused);
	};

	const playNextChunk = (playedSeconds: number) => {
		if (playbackStart === null || playedSeconds <= 0) {
			playbackStart = null;
			return;
		}
		startPlayback(new Date(playbackStart.getTime() + playedSeconds * 1000));
		isContinuation = true;
	};

	const handlePlaybackError = () => {
		if (isContinuation) {
			paused = true;
			recordingsExhausted = true;
			return;
		}
		playbackStart = null;
	};

	const path = createQuery(() => ({
		...pathsQueries.get(name),
		refetchInterval: 5_000
	}));
</script>

<div class="content">
	<main class="left">
		<Video
			{name}
			{playbackStart}
			{playbackPosition}
			{paused}
			{playbackRate}
			onEnded={playNextChunk}
			onError={handlePlaybackError}
			onProgress={(seconds) => {
				isContinuation = false;
				elapsedSeconds = seconds;
			}}
		/>
		<Recordings
			{name}
			{playbackPosition}
			startPlayback={selectPlayback}
			{paused}
			{recordingsExhausted}
			{playbackRate}
			onSetPlaybackRate={(rate: number) => (playbackRate = rate)}
			onBackToLive={() => (playbackStart = null)}
			onTogglePause={() => (paused = !paused)}
		/>
	</main>
	<StreamInfo path={path.data} error={path.error} updatedAt={path.dataUpdatedAt} />
</div>

<style>
	.content {
		display: flex;
		flex-grow: 1;
	}
	.left {
		flex-grow: 1;
		display: flex;
		flex-direction: column;
	}
</style>
