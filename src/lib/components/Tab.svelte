<script lang="ts">
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import type { MouseEventHandler } from 'svelte/elements';

	type Props = { children: Snippet } & (
		| { href: string; selected?: never; onclick?: never }
		| { href?: never; selected: boolean; onclick: MouseEventHandler<HTMLButtonElement> }
	);

	let { href, selected, onclick, children }: Props = $props();

	let active = $derived(selected ?? page.url.pathname === href);
</script>

<li role="presentation">
	{#if href !== undefined}
		<!-- eslint-disable svelte/no-navigation-without-resolve -- href is resolved by the caller -->
		<a {href} role="tab" aria-selected={active}>{@render children()}</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	{:else}
		<button type="button" role="tab" aria-selected={active} {onclick}>
			{@render children()}
		</button>
	{/if}
</li>

<style>
	li {
		flex-grow: 1;
		display: flex;
		width: 25%;
	}
	a,
	button {
		flex-grow: 1;
		padding: 12px 15px;
		color: inherit;
		border-radius: 4px;
		line-height: 1.5;
		display: flex;
		align-items: center;
		gap: 10px;
	}
	button {
		background: transparent;
		border: none;
		cursor: pointer;
		font: inherit;
		text-align: left;
	}
	a:hover,
	button:hover {
		background: rgba(128, 128, 128, 0.15);
	}
	a[aria-selected='true'],
	button[aria-selected='true'] {
		border-bottom-color: transparent;
		background: rgba(255 255 255 / 10%);
	}
</style>
