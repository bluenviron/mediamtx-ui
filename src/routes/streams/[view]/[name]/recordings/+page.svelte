<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Actions from '#lib/components/Actions.svelte';
	import DeleteSegmentButton from '#lib/components/DeleteSegmentButton.svelte';
	import Paginator from '#lib/components/Paginator.svelte';
	import Table from '#lib/components/Table.svelte';
	import TableBody from '#lib/components/TableBody.svelte';
	import TableCol from '#lib/components/TableCol.svelte';
	import TableEmptyRow from '#lib/components/TableEmptyRow.svelte';
	import TableHead from '#lib/components/TableHead.svelte';
	import TableHeadCol from '#lib/components/TableHeadCol.svelte';
	import TableRow from '#lib/components/TableRow.svelte';
	import { ITEMS_PER_PAGE, pageFromURL } from '#lib/pagination.ts';
	import { recordingsAPI } from '#lib/services/api/recordings/api.ts';
	import { recordingsQueries } from '#lib/services/api/recordings/queries.ts';

	const name = $derived(page.params.name ?? '');

	const pageNum = $derived(pageFromURL(page.url, 'page'));

	const recording = createQuery(() => recordingsQueries.get(name));

	const segments = $derived(recording.data?.segments ?? []);
	const pageSegments = $derived(
		segments.slice(pageNum * ITEMS_PER_PAGE, (pageNum + 1) * ITEMS_PER_PAGE)
	);

	const formatDuration = (seconds: number | null) =>
		seconds === null ? '-' : `${seconds.toFixed(1)}s`;
</script>

<h2>Recording segments</h2>

{#if recording.isError}
	<p>Error: {recording.error.message}</p>
{:else if recording.data}
	<Table>
		<TableHead>
			<TableRow>
				<TableHeadCol>Start</TableHeadCol>
				<TableHeadCol>Duration</TableHeadCol>
				<TableHeadCol class="actions-col">Actions</TableHeadCol>
			</TableRow>
		</TableHead>
		<TableBody>
			{#each pageSegments as segment (segment.start)}
				<TableRow>
					<TableCol>{new Date(segment.start).toLocaleString()}</TableCol>
					<TableCol>{formatDuration(segment.duration)}</TableCol>
					<TableCol class="actions-col">
						<Actions>
							<DeleteSegmentButton
								deleteSegment={() => recordingsAPI.deleteSegment(name, segment.start)}
								queryKey={recordingsQueries.get(name).queryKey}
							/>
						</Actions>
					</TableCol>
				</TableRow>
			{:else}
				<TableEmptyRow colspan={3} />
			{/each}
		</TableBody>
	</Table>
	{#if segments.length > 0}
		<div class="bottom-bar">
			<Paginator page={pageNum} itemCount={segments.length} />
		</div>
	{/if}
{:else}
	<p>Loading…</p>
{/if}

<style>
	:global(.actions-col) {
		width: 1px;
		white-space: nowrap;
	}
	.bottom-bar {
		display: flex;
		margin-top: 20px;
		justify-content: flex-end;
	}
</style>
