<script lang="ts">
	import volumeOffIcon from '#lib/assets/icons/volume-off.svg';
	import volumeOnIcon from '#lib/assets/icons/volume-on.svg';

	import InputRange from './InputRange.svelte';

	let { muted = $bindable(), volume = $bindable() }: { muted: boolean; volume: number } = $props();

	const silent = $derived(muted || volume === 0);
	const label = $derived(silent ? 'Unmute' : 'Mute');

	const toggleMuted = () => {
		if (silent && volume === 0) {
			volume = 1;
		}
		muted = !silent;
	};

	const setVolume = (event: Event) => {
		volume = Number((event.currentTarget as HTMLInputElement).value);
		muted = volume === 0;
	};
</script>

<div class="volume">
	<div class="slider">
		<InputRange
			min={0}
			max={1}
			step="0.01"
			value={muted ? 0 : volume}
			style="width: 100px; margin: 0; flex-shrink: 0; transform: rotate(-90deg)"
			oninput={setVolume}
			aria-label="Volume"
			aria-orientation="vertical"
		/>
	</div>
	<!-- no tooltip: it would cover the slider -->
	<button type="button" aria-label={label} onclick={toggleMuted}>
		<img src={silent ? volumeOffIcon : volumeOnIcon} alt="" />
	</button>
</div>

<style>
	.volume {
		position: absolute;
		bottom: 0;
		/* next to the fullscreen button */
		right: 60px;
		width: 60px;
		border-radius: 4px 4px 0 0;
		background: rgba(0, 0, 0, 0.8);
	}
	.slider {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 0;
		overflow: hidden;
		opacity: 0;
	}
	.volume:hover .slider,
	.volume:focus-within .slider {
		height: 124px;
		opacity: 1;
	}
	button {
		display: block;
		appearance: none;
		height: 60px;
		width: 60px;
		border: 0;
		cursor: pointer;
		padding: 8px;
		border-radius: 4px 4px 0 0;
		background: transparent;
	}
	button:hover {
		background: rgba(32, 32, 32, 0.8);
	}
	img {
		width: 100%;
		height: 100%;
	}
</style>
