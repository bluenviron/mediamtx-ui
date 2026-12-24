<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	let {
		href,
		target,
		disabled,
		onclick,
		children,
		icon,
		compact = false,
		ariaLabel,
		popovertarget,
		type = 'button'
	}: {
		href?: string;
		target?: HTMLAnchorAttributes['target'];
		disabled?: boolean;
		onclick?: HTMLButtonAttributes['onclick'];
		children?: Snippet;
		icon?: string;
		compact?: boolean;
		ariaLabel?: string;
		popovertarget?: HTMLButtonAttributes['popovertarget'];
		type?: HTMLButtonAttributes['type'];
	} = $props();
</script>

{#snippet label()}
	{#if icon}
		<img src={icon} alt="" />
	{/if}
	{@render children?.()}
{/snippet}

{#if href !== undefined}
	<!-- eslint-disable svelte/no-navigation-without-resolve -- href is resolved by the caller -->
	<a
		href={disabled ? undefined : href}
		{target}
		rel={target === '_blank' ? 'noopener' : undefined}
		aria-label={ariaLabel}
		aria-disabled={disabled ? 'true' : undefined}
		class={{ compact }}
	>
		{@render label()}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
	<button {type} {disabled} {onclick} {popovertarget} aria-label={ariaLabel} class={{ compact }}>
		{@render label()}
	</button>
{/if}

<style>
	a,
	button {
		appearance: none;
		padding: 9px 19px;
		border: 1px solid #666;
		border-radius: 4px;
		background: transparent;
		color: inherit;
		font: inherit;
		white-space: nowrap;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	.compact {
		height: 2rem;
		padding: 0 11px;
	}
	a:not([aria-disabled='true']):hover,
	button:enabled:hover {
		border-color: #999;
	}
	button:disabled,
	a[aria-disabled='true'] {
		opacity: 0.5;
		cursor: not-allowed;
	}
	img {
		width: 20px;
		height: 20px;
	}
</style>
