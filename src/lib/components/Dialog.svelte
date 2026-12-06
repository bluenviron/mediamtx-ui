<script lang="ts">
	import type { Snippet } from 'svelte';

	import Button from './Button.svelte';

	let {
		title,
		children,
		confirmation
	}: {
		title: string;
		children: Snippet;
		confirmation?: { label: string; cancelLabel?: string; icon?: string; action: () => void };
	} = $props();

	const titleID = $props.id();
	let element = $state<HTMLDialogElement>();

	export const showModal = () => element?.showModal();

	const close = () => element?.close();
</script>

<dialog bind:this={element} aria-labelledby={titleID}>
	<h3 id={titleID}>{title}</h3>
	{#if confirmation}
		<form method="dialog" onsubmit={() => confirmation?.action()}>
			{@render children()}
			<div class="actions">
				<Button icon={confirmation.icon} type="submit">{confirmation.label}</Button>
				<Button onclick={close}>{confirmation.cancelLabel ?? 'Cancel'}</Button>
			</div>
		</form>
	{:else}
		{@render children()}
		<div class="actions">
			<Button onclick={close}>Close</Button>
		</div>
	{/if}
</dialog>

<style>
	dialog {
		padding: 24px;
		border: 1px solid #555;
		border-radius: 4px;
		background: rgb(32, 32, 32);
		color: inherit;
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 80%);
	}
	h3 {
		margin-top: 0;
	}
	.actions {
		display: flex;
		gap: 8px;
		justify-content: center;
	}
</style>
