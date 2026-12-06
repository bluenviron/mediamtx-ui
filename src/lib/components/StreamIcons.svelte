<script lang="ts">
	import { createQuery } from '@tanstack/svelte-query';

	import { pathsQueries } from '#lib/services/api/paths/queries.ts';

	import StreamRecordingIcon from './StreamRecordingIcon.svelte';
	import StreamStatusIcon from './StreamStatusIcon.svelte';

	let { name }: { name: string } = $props();

	const path = createQuery(() => ({
		...pathsQueries.get(name),
		refetchInterval: 15_000
	}));
</script>

<div class="icons">
	{#if path.data?.recording}
		<StreamRecordingIcon />
	{/if}
	<StreamStatusIcon path={path.data} />
</div>

<style>
	.icons {
		position: absolute;
		right: 10px;
		inset-block: 0;
		display: flex;
		align-items: center;
		gap: 6px;
	}
</style>
