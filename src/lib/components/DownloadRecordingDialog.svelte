<script lang="ts">
	import { playbackAPI } from '#lib/services/playback/api.ts';

	import Dialog from './Dialog.svelte';

	let { name }: { name: string } = $props();

	const formatLocalDateTime = (date: Date) =>
		new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, -1);

	let dialog = $state<ReturnType<typeof Dialog>>();
	let startInput = $state('');
	let durationSeconds = $state<number | undefined>();
	let initialStart: Date;

	export const showModal = (start: Date) => {
		initialStart = start;
		startInput = formatLocalDateTime(start);
		durationSeconds = 60;
		dialog?.showModal();
	};

	const download = () => {
		if (durationSeconds === undefined) {
			return;
		}

		const editedStart = new Date(startInput);
		const start =
			editedStart.getTime() === new Date(formatLocalDateTime(initialStart)).getTime()
				? initialStart
				: editedStart;
		const link = document.createElement('a');
		link.href = playbackAPI.getURL(name, start, durationSeconds, 'mp4');
		link.download = `${name.replaceAll('/', '_')}-${start.toISOString().replaceAll(':', '-')}.mp4`;
		link.click();
	};
</script>

<Dialog
	bind:this={dialog}
	title="Download recording"
	confirmation={{ label: 'Download', action: download }}
>
	<div class="fields">
		<label>
			Start date (local)
			<input type="datetime-local" step="0.001" required bind:value={startInput} />
		</label>
		<label>
			Duration (seconds)
			<input type="number" min="0.001" step="0.001" required bind:value={durationSeconds} />
		</label>
	</div>
</Dialog>

<style>
	.fields {
		display: grid;
		gap: 12px;
		margin-bottom: 20px;
	}
	label {
		display: grid;
		gap: 4px;
	}
	input {
		width: 100%;
		padding: 6px 8px;
		border: 1px solid #555;
		border-radius: 4px;
		background: #292929;
		color: inherit;
		color-scheme: dark;
	}
</style>
