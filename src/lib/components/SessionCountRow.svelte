<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import { createQuery } from '@tanstack/svelte-query';
	import type { QueryFunction } from '@tanstack/svelte-query';

	import MonitorEntityLink from './MonitorEntityLink.svelte';
	import TableCol from './TableCol.svelte';
	import TableRow from './TableRow.svelte';

	let {
		query,
		label,
		href
	}: {
		query: { queryKey: readonly unknown[]; queryFn?: unknown };
		label: string;
		href: ResolvedPathname;
	} = $props();

	const sessions = createQuery(() => ({
		queryKey: query.queryKey,
		queryFn: query.queryFn as QueryFunction<{ itemCount: number }, readonly unknown[]>,
		refetchInterval: 5_000
	}));
</script>

<TableRow>
	<TableCol>
		<MonitorEntityLink {href} id={label} />
	</TableCol>
	<TableCol>
		{#if sessions.isError}
			error
		{:else if sessions.data}
			{sessions.data.itemCount}
		{:else}
			…
		{/if}
	</TableCol>
</TableRow>
