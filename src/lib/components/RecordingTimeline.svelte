<script lang="ts">
	import type { PlaybackEntry } from '#lib/services/playback/types.ts';

	type Range = { start: Date; end: Date };

	let {
		range,
		entries,
		marker,
		onSelect
	}: {
		range: Range;
		entries: PlaybackEntry[];
		marker: Date | null;
		onSelect: (time: Date) => void;
	} = $props();

	const HOUR = 3_600_000;
	const TICK_STEPS = [
		60_000,
		5 * 60_000,
		15 * 60_000,
		30 * 60_000,
		HOUR,
		3 * HOUR,
		6 * HOUR,
		12 * HOUR,
		24 * HOUR
	];
	const MAX_TICKS = 12;

	const computeTickStep = (spanMs: number) =>
		TICK_STEPS.find((step) => spanMs / step <= MAX_TICKS) ?? TICK_STEPS[TICK_STEPS.length - 1];

	const formatTick = (time: number, spanMs: number) => {
		const date = new Date(time);
		return spanMs > 24 * HOUR
			? date.toLocaleString([], { day: '2-digit', month: '2-digit', hour: '2-digit' })
			: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	};

	const startMs = $derived(range.start.getTime());
	const spanMs = $derived(range.end.getTime() - startMs);

	const toPercent = (time: number) => ((time - startMs) / spanMs) * 100;

	const ticks = $derived.by(() => {
		const step = computeTickStep(spanMs);
		const out: { left: number; label: string }[] = [];
		for (let t = Math.ceil(startMs / step) * step; t < startMs + spanMs; t += step) {
			out.push({ left: toPercent(t), label: formatTick(t, spanMs) });
		}
		return out;
	});

	const blocks = $derived(
		entries
			.map((entry) => {
				const from = Math.max(new Date(entry.start).getTime(), startMs);
				const to = Math.min(
					new Date(entry.start).getTime() + entry.duration * 1000,
					startMs + spanMs
				);
				return { entry, left: toPercent(from), width: toPercent(to) - toPercent(from) };
			})
			.filter((block) => block.width > 0)
	);

	const markerLeft = $derived.by(() => {
		if (marker === null) {
			return null;
		}
		const left = toPercent(marker.getTime());
		return left >= 0 && left <= 100 ? left : null;
	});

	// stored as a fraction, so that the time stays right when the range changes under the pointer
	let hoverFraction = $state<number | null>(null);

	const toTime = (fraction: number) => new Date(startMs + fraction * spanMs);

	const computeFraction = (event: MouseEvent) => {
		const box = event.currentTarget as HTMLElement;
		// exclude borders, since content is positioned inside them
		const x = event.clientX - box.getBoundingClientRect().left - box.clientLeft;
		return Math.min(Math.max(x / box.clientWidth, 0), 1);
	};

	const selectAt = (event: MouseEvent) => onSelect(toTime(computeFraction(event)));

	const onPointerMove = (event: PointerEvent) => {
		hoverFraction = event.pointerType === 'touch' ? null : computeFraction(event);
	};
</script>

<div class="component">
	<div class="axis">
		{#each ticks as tick (tick.left)}
			<span class="tick" style:left="{tick.left}%">{tick.label}</span>
		{/each}
		{#if hoverFraction !== null}
			<span
				class="hover-time"
				style:left="{hoverFraction * 100}%"
				style:transform="translateX({-hoverFraction * 100}%)"
			>
				{toTime(hoverFraction).toLocaleString()}
			</span>
		{/if}
	</div>
	<div
		class="box"
		onclick={selectAt}
		onpointermove={onPointerMove}
		onpointerleave={() => (hoverFraction = null)}
	>
		{#each ticks as tick (tick.left)}
			<div class="gridline" style:left="{tick.left}%"></div>
		{/each}
		{#each blocks as block (block.entry.start)}
			<div class="segment" style:left="{block.left}%" style:width="max({block.width}%, 2px)"></div>
		{/each}
		{#if markerLeft !== null}
			<div class="marker" style:left="{markerLeft}%"></div>
		{/if}
		{#if hoverFraction !== null}
			<div class="hover-line" style:left="{hoverFraction * 100}%"></div>
		{/if}
	</div>
	<div class="axis">
		{#each ticks as tick (tick.left)}
			<span class="tick" style:left="{tick.left}%">{tick.label}</span>
		{/each}
	</div>
</div>

<style>
	.component {
		flex-grow: 1;
		display: flex;
		flex-direction: column;
	}
	.box {
		position: relative;
		height: 50px;
		border: 1px solid currentColor;
		overflow: hidden;
		flex-grow: 1;
	}
	.gridline {
		position: absolute;
		top: 0;
		bottom: 0;
		border-left: 1px solid currentColor;
		opacity: 0.25;
	}
	.segment {
		position: absolute;
		top: 0;
		bottom: 0;
		background: #e0e0e0;
		cursor: pointer;
	}
	.marker {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 3px;
		margin-left: -1.5px;
		background: #1399f2;
		pointer-events: none;
	}
	.hover-line {
		position: absolute;
		top: 0;
		bottom: 0;
		border-left: 1px solid #555;
		pointer-events: none;
	}
	.hover-time {
		position: absolute;
		bottom: 0;
		z-index: 1;
		padding: 3px 8px;
		border: 1px solid #525252;
		border-radius: 4px;
		background: #262626;
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		pointer-events: none;
	}
	.axis {
		position: relative;
		height: 20px;
	}
	.tick {
		position: absolute;
		transform: translateX(-50%);
		font-size: 12px;
		white-space: nowrap;
	}
</style>
