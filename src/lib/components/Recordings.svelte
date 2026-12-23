<script lang="ts">
	import { createQuery } from '@tanstack/svelte-query';
	import { tick } from 'svelte';

	import downloadIcon from '#lib/assets/icons/playback-download.svg';
	import liveIcon from '#lib/assets/icons/playback-live.svg';
	import pauseIcon from '#lib/assets/icons/playback-pause.svg';
	import playIcon from '#lib/assets/icons/playback-play.svg';
	import skipBackIcon from '#lib/assets/icons/playback-skip-back.svg';
	import skipForwardIcon from '#lib/assets/icons/playback-skip-forward.svg';
	import Button from '#lib/components/Button.svelte';
	import DayPicker from '#lib/components/DayPicker.svelte';
	import DownloadRecordingDialog from '#lib/components/DownloadRecordingDialog.svelte';
	import InputRange from '#lib/components/InputRange.svelte';
	import RecordingTimeline from '#lib/components/RecordingTimeline.svelte';
	import Select from '#lib/components/Select.svelte';
	import Tooltip from '#lib/components/Tooltip.svelte';
	import { addDays, startOfDay } from '#lib/days.ts';
	import { playbackQueries } from '#lib/services/playback/queries.ts';

	const {
		name,
		playbackPosition,
		startPlayback,
		paused,
		recordingsExhausted,
		playbackRate,
		onSetPlaybackRate,
		onTogglePause,
		onBackToLive
	} = $props();

	const ZOOM_PRESETS = [
		{ label: 'Last hour', value: 3_600_000 },
		{ label: 'Last 6 hours', value: 6 * 3_600_000 },
		{ label: 'Last 24 hours', value: 24 * 3_600_000 },
		{ label: 'Yesterday', value: 'yesterday' },
		{ label: 'Last 7 days', value: 7 * 24 * 3_600_000 }
	] as const;

	const PLAYBACK_RATES = [0.25, 0.5, 1, 2, 4, 8, 16];
	const SKIP_SECONDS = 30;
	const MIN_MS_PER_PIXEL = 1000;
	const FALLBACK_MAX_SPAN_MS = ZOOM_PRESETS[0].value;
	const DRAG_THRESHOLD_PX = 4;

	const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

	const computeViewRange = (end: number, span: number) => ({
		start: new Date(end - span),
		end: new Date(end)
	});

	let requestedSpanMs = $state(Infinity);
	let now = $state(Date.now());
	let timelineWidth = $state(0);
	// null means the end of the timeline
	let requestedViewEndMs = $state<number | null>(null);
	// when set, the timeline is restricted to this day
	let selectedDay = $state<number | null>(null);
	let timelineElement = $state<HTMLElement>();
	let scrollbarElement = $state<HTMLElement>();
	let timelineDrag: { pointerId: number; x: number } | undefined;
	let draggingTimeline = $state(false);

	const playback = createQuery(() => ({
		...playbackQueries.list(name),
		refetchInterval: 30_000
	}));

	const recordingRanges = $derived(
		(playback.data ?? []).map(({ start, duration }) => {
			const startMs = new Date(start).getTime();
			return { startMs, endMs: startMs + duration * 1000 };
		})
	);

	const oldestRecordingMs = $derived(
		recordingRanges.length === 0 ? null : Math.min(...recordingRanges.map(({ startMs }) => startMs))
	);

	const yesterday = $derived.by(() => {
		const date = new Date(now);
		const year = date.getFullYear();
		const month = date.getMonth();
		const day = date.getDate();
		const startMs = new Date(year, month, day - 1).getTime();
		const endMs = new Date(year, month, day).getTime();
		return { startMs, endMs, spanMs: endMs - startMs };
	});
	const hasHistoryBeforeToday = $derived(
		oldestRecordingMs !== null && oldestRecordingMs < yesterday.endMs
	);
	const timelineStartMs = $derived(
		oldestRecordingMs === null
			? now - FALLBACK_MAX_SPAN_MS
			: hasHistoryBeforeToday
				? Math.min(oldestRecordingMs, yesterday.startMs)
				: oldestRecordingMs
	);
	const minSpanMs = $derived(Math.max(timelineWidth, 1) * MIN_MS_PER_PIXEL);
	const allDaysSpanMs = $derived(Math.max(now - timelineStartMs, minSpanMs));
	const timelineEndMs = $derived(
		selectedDay === null ? now : Math.min(addDays(selectedDay, 1), now)
	);
	const maxSpanMs = $derived(
		selectedDay === null ? allDaysSpanMs : Math.max(timelineEndMs - selectedDay, minSpanMs)
	);
	const canShowYesterday = $derived(hasHistoryBeforeToday && yesterday.spanMs >= minSpanMs);
	const spanMs = $derived(clamp(requestedSpanMs, minSpanMs, maxSpanMs));

	const oldestViewEndMs = $derived(timelineEndMs - maxSpanMs + spanMs);
	const canPan = $derived(spanMs < maxSpanMs);
	const viewEndMs = $derived(
		clamp(requestedViewEndMs ?? timelineEndMs, oldestViewEndMs, timelineEndMs)
	);
	const viewRange = $derived(computeViewRange(viewEndMs, spanMs));

	const scrollPosition = $derived(
		timelineEndMs === oldestViewEndMs
			? 1
			: (viewEndMs - oldestViewEndMs) / (timelineEndMs - oldestViewEndMs)
	);

	const panBy = (deltaMs: number) => {
		const end = clamp(viewEndMs + deltaMs, oldestViewEndMs, timelineEndMs);
		requestedViewEndMs = end === timelineEndMs ? null : end;
	};

	const onTimelinePointerDown = (event: PointerEvent) => {
		if (!canPan || !event.isPrimary || event.button !== 0 || timelineDrag) {
			return;
		}
		timelineDrag = { pointerId: event.pointerId, x: event.clientX };
	};

	const onTimelinePointerEnd = (event: PointerEvent) => {
		if (timelineDrag?.pointerId === event.pointerId) {
			timelineDrag = undefined;
			draggingTimeline = false;
		}
	};

	const onTimelinePointerMove = (event: PointerEvent) => {
		if (timelineDrag?.pointerId !== event.pointerId) {
			return;
		}
		if (!(event.buttons & 1) || !timelineElement) {
			onTimelinePointerEnd(event);
			return;
		}
		const deltaX = event.clientX - timelineDrag.x;
		if (!draggingTimeline) {
			if (Math.abs(deltaX) < DRAG_THRESHOLD_PX) {
				return;
			}
			timelineElement.setPointerCapture(event.pointerId);
			draggingTimeline = true;
		}
		if (deltaX !== 0 && timelineWidth > 0) {
			panBy((-deltaX / timelineWidth) * spanMs);
		}
		timelineDrag.x = event.clientX;
	};

	const maxScrollLeft = (element: HTMLElement) => element.scrollWidth - element.clientWidth;

	const syncScrollbar = (element: HTMLElement, position: number) => {
		const target = position * maxScrollLeft(element);
		if (Math.abs(element.scrollLeft - target) > 1) {
			element.scrollLeft = target;
		}
	};

	const onScrollbarScroll = (event: Event) => {
		const element = event.currentTarget as HTMLElement;
		const max = maxScrollLeft(element);
		if (max <= 0 || Math.abs(element.scrollLeft - scrollPosition * max) <= 1) {
			return;
		}
		const position = element.scrollLeft / max;
		const atRightEdge = max - element.scrollLeft <= 1;
		requestedViewEndMs = atRightEdge
			? null
			: oldestViewEndMs + position * (timelineEndMs - oldestViewEndMs);
	};

	const WHEEL_ZOOM_SENSITIVITY = 0.002;

	const computeTimeAtCursor = (event: MouseEvent) => {
		const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
		const fraction = (event.clientX - rect.left) / rect.width;
		return viewEndMs - spanMs + fraction * spanMs;
	};

	const onTimelineWheel = (event: WheelEvent) => {
		const panDelta = event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX;
		if (panDelta !== 0) {
			event.preventDefault();
			panBy((panDelta / timelineWidth) * spanMs);
			return;
		}
		if (event.deltaY !== 0) {
			event.preventDefault();
			zoomTo(spanMs * Math.exp(event.deltaY * WHEEL_ZOOM_SENSITIVITY), computeTimeAtCursor(event));
		}
	};

	const selectedPreset = $derived(
		canShowYesterday && viewEndMs === yesterday.endMs && spanMs === yesterday.spanMs
			? 'yesterday'
			: selectedDay !== null
				? ''
				: (ZOOM_PRESETS.find((preset) => preset.value === spanMs)?.value ?? '')
	);

	const zoomPosition = $derived(
		maxSpanMs === minSpanMs ? 0 : Math.log(maxSpanMs / spanMs) / Math.log(maxSpanMs / minSpanMs)
	);

	const computeZoomAnchor = () => {
		const marker = playbackPosition?.getTime();
		const isMarkerVisible =
			marker !== undefined && marker >= viewEndMs - spanMs && marker <= viewEndMs;
		return isMarkerVisible ? marker : viewEndMs;
	};

	const zoomTo = (newSpanMs: number, anchor = computeZoomAnchor()) => {
		const span = clamp(newSpanMs, minSpanMs, maxSpanMs);
		const anchorFraction = (viewEndMs - anchor) / spanMs;
		const end = clamp(
			anchor + anchorFraction * span,
			timelineEndMs - maxSpanMs + span,
			timelineEndMs
		);
		requestedSpanMs = span;
		requestedViewEndMs = end === timelineEndMs ? null : end;
	};

	const selectPreset = async (event: Event) => {
		const select = event.currentTarget as HTMLSelectElement;
		if (select.value === 'yesterday') {
			selectDay(yesterday.startMs);
		} else if (selectedDay !== null) {
			selectedDay = null;
			requestedSpanMs = Number(select.value);
			requestedViewEndMs = null;
		} else {
			zoomTo(Number(select.value));
		}
		await tick();
		select.value = String(selectedPreset);
	};

	const recordedDays = $derived(
		new Set(
			recordingRanges.flatMap(({ startMs, endMs }) => {
				const days: number[] = [];
				for (let day = startOfDay(startMs); day < endMs; day = addDays(day, 1)) {
					days.push(day);
				}
				return days;
			})
		)
	);

	const selectDay = (day: number | null) => {
		selectedDay = day;
		requestedSpanMs = Infinity;
		requestedViewEndMs = null;
	};

	const setZoomPosition = (event: Event) => {
		const position = Number((event.currentTarget as HTMLInputElement).value);
		zoomTo(maxSpanMs * Math.pow(minSpanMs / maxSpanMs, position));
	};

	$effect(() => {
		timelineElement?.addEventListener('wheel', onTimelineWheel, { passive: false });
		return () => timelineElement?.removeEventListener('wheel', onTimelineWheel);
	});

	$effect(() => {
		if (scrollbarElement) {
			syncScrollbar(scrollbarElement, scrollPosition);
		}
	});

	$effect(() => {
		const id = setInterval(() => (now = Date.now()), 30_000);
		return () => clearInterval(id);
	});

	const hasRecordings = $derived((playback.data?.length ?? 0) > 0);
	let downloadDialog = $state<ReturnType<typeof DownloadRecordingDialog>>();

	const openDownloadDialog = () => {
		if (playbackPosition) {
			if (!paused) {
				onTogglePause();
			}
			downloadDialog?.showModal(playbackPosition);
		}
	};

	const hasRecordingAt = (timeMs: number) =>
		recordingRanges.some(({ startMs, endMs }) => timeMs >= startMs && timeMs < endMs);

	const playAt = (time: Date) => {
		if (hasRecordingAt(time.getTime())) {
			startPlayback(time);
		}
	};

	const skipTarget = (seconds: number) => {
		if (!playbackPosition) {
			return null;
		}
		const targetMs = playbackPosition.getTime() + seconds * 1000;
		return hasRecordingAt(targetMs) ? new Date(targetMs) : null;
	};

	const skipBackTarget = $derived(skipTarget(-SKIP_SECONDS));
	const skipForwardTarget = $derived(skipTarget(SKIP_SECONDS));

	const skipTo = (target: Date | null) => {
		if (target !== null) {
			startPlayback(target, paused);
		}
	};
</script>

<svelte:window
	onpointermove={onTimelinePointerMove}
	onpointerup={onTimelinePointerEnd}
	onpointercancel={onTimelinePointerEnd}
/>

{#if playback.isError || hasRecordings}
	<div class="recordings">
		{#if playback.isError}
			<p>Error: {playback.error.message}</p>
		{:else}
			<DownloadRecordingDialog bind:this={downloadDialog} {name} />
			<div class="top-bar">
				<div class="spacer"></div>
				<Tooltip text={skipBackTarget === null ? undefined : `Skip back ${SKIP_SECONDS} seconds`}>
					<Button
						compact
						icon={skipBackIcon}
						onclick={() => skipTo(skipBackTarget)}
						disabled={skipBackTarget === null}
					/>
				</Tooltip>
				<Tooltip
					text={!playbackPosition || recordingsExhausted ? undefined : paused ? 'Play' : 'Pause'}
				>
					<Button
						compact
						icon={paused ? playIcon : pauseIcon}
						onclick={onTogglePause}
						disabled={!playbackPosition || recordingsExhausted}
					/>
				</Tooltip>
				<Tooltip
					text={skipForwardTarget === null ? undefined : `Skip forward ${SKIP_SECONDS} seconds`}
				>
					<Button
						compact
						icon={skipForwardIcon}
						onclick={() => skipTo(skipForwardTarget)}
						disabled={skipForwardTarget === null}
					/>
				</Tooltip>
				<Tooltip text={!playbackPosition ? undefined : 'Playback speed'}>
					<Select
						aria-label="Playback speed"
						style="width: 88px; height: 2rem; padding: 0 30px 0 11px"
						value={playbackRate}
						onchange={(event) => onSetPlaybackRate(Number(event.currentTarget.value))}
						disabled={!playbackPosition}
					>
						{#each PLAYBACK_RATES as rate (rate)}
							<option value={rate}>{rate}x</option>
						{/each}
					</Select>
				</Tooltip>
				<Tooltip text={!playbackPosition ? undefined : 'Download recording'}>
					<Button
						compact
						icon={downloadIcon}
						onclick={openDownloadDialog}
						disabled={!playbackPosition}
					/>
				</Tooltip>
				<div class="spacer end">
					<Button compact icon={liveIcon} onclick={onBackToLive} disabled={!playbackPosition}>
						Back to live
					</Button>
				</div>
			</div>

			<div
				class="timeline"
				class:pannable={canPan}
				class:dragging={draggingTimeline}
				bind:clientWidth={timelineWidth}
				bind:this={timelineElement}
				onpointerdown={onTimelinePointerDown}
			>
				<RecordingTimeline
					marker={playbackPosition}
					range={viewRange}
					entries={playback.data ?? []}
					onSelect={playAt}
				/>
			</div>
			<div class="scrollbar" bind:this={scrollbarElement} onscroll={onScrollbarScroll}>
				<div class="scrollbar-content" style:width="{(maxSpanMs / spanMs) * 100}%"></div>
			</div>

			<div class="bottom-bar">
				<span class="zoom-label">Zoom</span>
				<InputRange
					min={0}
					max={1}
					step="0.001"
					value={zoomPosition}
					style="width: 200px"
					oninput={setZoomPosition}
					aria-label="Zoom timeline"
				/>
				<Select aria-label="Zoom presets" value={selectedPreset} onchange={selectPreset}>
					<option value="" disabled hidden>Pick a range</option>
					{#each ZOOM_PRESETS as { label, value } (value)}
						<option
							{value}
							disabled={value === 'yesterday'
								? !canShowYesterday
								: value < minSpanMs || value > allDaysSpanMs}
						>
							{label}
						</option>
					{/each}
				</Select>
				<DayPicker value={selectedDay} availableDays={recordedDays} {now} onSelect={selectDay} />
			</div>
		{/if}
	</div>
{/if}

<style>
	.recordings {
		height: 250px;
		padding-top: 20px;
		display: flex;
		flex-direction: column;
	}
	.top-bar {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 10px;
	}
	.spacer {
		flex: 1 1 0;
		display: flex;
	}
	.spacer.end {
		justify-content: flex-end;
	}
	.bottom-bar {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 12px;
		margin-top: 10px;
	}
	.timeline {
		flex-grow: 1;
		display: flex;
		flex-direction: column;
	}
	.timeline.pannable {
		cursor: grab;
		user-select: none;
	}
	.timeline.pannable,
	.timeline.pannable :global(.box) {
		touch-action: pan-y pinch-zoom;
	}
	.timeline.dragging,
	.timeline.dragging :global(*) {
		cursor: grabbing;
	}
	.scrollbar {
		overflow-x: scroll;
		overflow-y: hidden;
	}
	.scrollbar-content {
		height: 1px;
	}
</style>
