<script lang="ts">
	import { createMutation, useQueryClient } from '@tanstack/svelte-query';

	import deleteIcon from '#lib/assets/icons/delete.svg';

	import Button from './Button.svelte';
	import Dialog from './Dialog.svelte';

	let {
		deleteSegment,
		queryKey
	}: { deleteSegment: () => Promise<void>; queryKey: readonly unknown[] } = $props();

	const queryClient = useQueryClient();

	let dialog = $state<ReturnType<typeof Dialog>>();

	const mutation = createMutation(() => ({
		mutationFn: deleteSegment,
		onSuccess: () => queryClient.invalidateQueries({ queryKey })
	}));
</script>

<Button icon={deleteIcon} disabled={mutation.isPending} onclick={() => dialog?.showModal()}>
	Delete
</Button>
{#if mutation.isError}
	<span>{mutation.error.message}</span>
{/if}

<Dialog
	bind:this={dialog}
	title="Delete recording segment"
	confirmation={{ label: 'Yes', cancelLabel: 'No', action: () => mutation.mutate() }}
>
	<p>Are you sure you want to delete this recording segment?</p>
</Dialog>
