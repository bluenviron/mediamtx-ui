<script lang="ts">
	import { createMutation, useQueryClient } from '@tanstack/svelte-query';

	import kickIcon from '#lib/assets/icons/kick.svg';

	import Button from './Button.svelte';
	import Dialog from './Dialog.svelte';

	let { kick, queryKey }: { kick: () => Promise<void>; queryKey: readonly unknown[] } = $props();

	const queryClient = useQueryClient();

	let dialog = $state<ReturnType<typeof Dialog>>();

	const mutation = createMutation(() => ({
		mutationFn: kick,
		onSuccess: () => queryClient.invalidateQueries({ queryKey })
	}));
</script>

<Button icon={kickIcon} disabled={mutation.isPending} onclick={() => dialog?.showModal()}>
	Kick
</Button>
{#if mutation.isError}
	<span>{mutation.error.message}</span>
{/if}

<Dialog
	bind:this={dialog}
	title="Kick connection"
	confirmation={{ label: 'Kick', icon: kickIcon, action: () => mutation.mutate() }}
>
	<p>Are you sure you want to kick this connection?</p>
</Dialog>
