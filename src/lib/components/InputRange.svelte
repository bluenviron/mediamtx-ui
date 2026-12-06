<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	let {
		value,
		min = 0,
		max = 100,
		...attributes
	}: Omit<HTMLInputAttributes, 'type' | 'value' | 'min' | 'max'> & {
		value: number;
		min?: number;
		max?: number;
	} = $props();

	const fill = $derived(max > min ? ((value - min) / (max - min)) * 100 : 0);
</script>

<input {...attributes} type="range" {min} {max} {value} style:--range-fill="{fill}%" />

<style>
	@media not (forced-colors: active) {
		input {
			--range-track: linear-gradient(to right, #aaa var(--range-fill), #555 var(--range-fill));
			appearance: none;
			height: 24px;
			border: 0;
			background: transparent;
		}
		input::-webkit-slider-runnable-track {
			height: 6px;
			border: 0;
			border-radius: 3px;
			background: var(--range-track);
		}
		input::-moz-range-track {
			height: 6px;
			border: 0;
			border-radius: 3px;
			background: var(--range-track);
		}
		input::-webkit-slider-thumb {
			appearance: none;
			width: 14px;
			height: 14px;
			margin-top: -4px;
			border: 0;
			border-radius: 50%;
			background: #ddd;
		}
		input::-moz-range-thumb {
			width: 14px;
			height: 14px;
			border: 0;
			border-radius: 50%;
			background: #ddd;
		}
	}
</style>
