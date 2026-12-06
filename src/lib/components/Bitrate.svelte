<script lang="ts">
	// counter: cumulative byte counter; updatedAt (ms): when that value was fetched.
	// updatedAt is needed because an unchanged response keeps the same object,
	// so the value alone can't mark a new sample.
	let { counter, updatedAt }: { counter: number; updatedAt: number } = $props();

	// the API only exposes byte counters, so the bitrate (bits/s) is derived
	// from the difference between two consecutive samples
	let prevTime: number | undefined;
	let prevCounter = 0;
	let bitrate = $state<number | null>(null);

	$effect(() => {
		if (prevTime !== undefined && updatedAt > prevTime) {
			// a negative delta means the counter was reset (e.g. stream restarted)
			const value = ((counter - prevCounter) * 8) / ((updatedAt - prevTime) / 1000);
			bitrate = counter >= prevCounter && Number.isFinite(value) ? value : null;
		}

		prevTime = updatedAt;
		prevCounter = counter;
	});

	const format = (bps: number | null) => {
		if (bps === null || !Number.isFinite(bps)) {
			return '-';
		}
		if (bps >= 1e6) {
			return `${(bps / 1e6).toFixed(2)} Mbit/s`;
		}
		if (bps >= 1e3) {
			return `${(bps / 1e3).toFixed(1)} kbit/s`;
		}
		return `${Math.round(bps)} bit/s`;
	};
</script>

{format(bitrate)}
