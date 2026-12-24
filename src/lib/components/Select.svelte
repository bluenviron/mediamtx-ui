<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';

	let { children, value = $bindable(), ...attributes }: HTMLSelectAttributes = $props();
</script>

<span class="select">
	<select {...attributes} bind:value>
		{@render children?.()}
	</select>
</span>

<style>
	.select {
		display: inline-block;
		position: relative;
	}
	.select::after {
		content: '';
		position: absolute;
		top: 50%;
		right: 12px;
		width: 16px;
		height: 16px;
		background: url('../assets/icons/select-arrow.svg') center / contain no-repeat;
		translate: 0 -50%;
		pointer-events: none;
	}
	.select:has(> select:open)::after {
		rotate: 180deg;
	}
	select {
		appearance: none;
		border: 1px solid #666;
		border-radius: 4px;
		background: transparent;
		color: #ddd;
		padding: 9px 35px 9px 19px;
		font: inherit;
		cursor: pointer;
	}
	select:enabled:hover {
		border-color: #999;
	}
	.select:has(> select:disabled) {
		opacity: 0.5;
	}
	select:disabled {
		cursor: not-allowed;
	}
	select:focus {
		outline: 2px solid #999;
		outline-offset: 2px;
	}
	select:has(> :global(option:checked:disabled)) {
		color: #bbb;
	}
	select:has(> :global(option[value='']:checked:disabled)) {
		color: white;
	}
	select > :global(option:enabled) {
		color: black;
	}
	select > :global(option:disabled) {
		color: GrayText;
	}
</style>
