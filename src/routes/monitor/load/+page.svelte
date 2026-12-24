<script lang="ts">
	import { onMount } from 'svelte';

	import type { Profile } from '#lib/services/pprof/decode.ts';

	import Loading from '#lib/components/Loading.svelte';
	import Select from '#lib/components/Select.svelte';
	import Tab from '#lib/components/Tab.svelte';
	import TabContent from '#lib/components/TabContent.svelte';
	import TableEmptyRow from '#lib/components/TableEmptyRow.svelte';
	import TabList from '#lib/components/TabList.svelte';
	import { pprofAPI } from '#lib/services/pprof/api.ts';

	type Result = Profile | Error;
	type Results = { heap: Result; cpu: Result; goroutine: Result };

	const TABS = [
		{ key: 'cpu', label: 'CPU' },
		{ key: 'heap', label: 'Memory' },
		{ key: 'goroutine', label: 'Goroutines' }
	] as const;

	const SAMPLE_INTERVAL_OPTIONS = [1, 2, 5, 10, 15, 30];

	let sampleSeconds = $state(5);
	let activeTab = $state<(typeof TABS)[number]['key']>('cpu');
	let results = $state<Results | undefined>();

	const formatValue = (value: number, unit: string): string => {
		if (unit === 'bytes') {
			const units = ['B', 'kB', 'MB', 'GB'];
			let v = value;
			let i = 0;
			while (v >= 1024 && i < units.length - 1) {
				v /= 1024;
				i++;
			}
			return `${v.toFixed(i === 0 ? 0 : 2)}${units[i]}`;
		}
		if (unit === 'nanoseconds') {
			return `${(value / 1e6).toFixed(0)}ms`;
		}
		return String(value);
	};

	const percent = (value: number, total: number): string =>
		total > 0 ? `${((value / total) * 100).toFixed(2)}%` : '-';

	onMount(() => {
		const controller = new AbortController();

		(async () => {
			while (!controller.signal.aborted) {
				try {
					results = await pprofAPI.fetchAll(sampleSeconds, controller.signal);
				} catch {
					return;
				}
			}
		})();

		return () => controller.abort();
	});
</script>

{#if results === undefined}
	<div class="loading">
		<Loading spinner />
	</div>
{:else}
	<h1>Server load monitor</h1>

	<div class="top-bar">
		<label for="sample-interval">
			<span>Sample interval:</span>
			<Select id="sample-interval" bind:value={sampleSeconds}>
				{#each SAMPLE_INTERVAL_OPTIONS as s (s)}
					<option value={s}>{s} secs</option>
				{/each}
			</Select>
		</label>
	</div>

	<TabList>
		{#each TABS as tab (tab.key)}
			<Tab selected={activeTab === tab.key} onclick={() => (activeTab = tab.key)}>
				{tab.label}
			</Tab>
		{/each}
	</TabList>

	{const result = $derived(results[activeTab])}
	<TabContent>
		{#if result instanceof Error}
			<p>{result.message}</p>
		{:else}
			<p>{result.type}: total {formatValue(result.total, result.unit)}</p>
			<table>
				<thead>
					<tr><th>flat</th><th>flat%</th><th>cum</th><th>cum%</th><th>function</th></tr>
				</thead>
				<tbody>
					{#each result.rows.slice(0, 100) as row (row.name)}
						<tr>
							<td>{formatValue(row.flat, result.unit)}</td>
							<td>{percent(row.flat, result.total)}</td>
							<td>{formatValue(row.cum, result.unit)}</td>
							<td>{percent(row.cum, result.total)}</td>
							<td class="name">{row.name}</td>
						</tr>
					{:else}
						<TableEmptyRow colspan={5} />
					{/each}
				</tbody>
			</table>
		{/if}
	</TabContent>
{/if}

<style>
	.loading {
		position: absolute;
		inset: 0;
		z-index: 100;
	}
	.top-bar {
		display: flex;
		gap: 20px;
		align-items: center;
		padding: 10px 0;
		margin-bottom: 10px;
	}
	.top-bar label span {
		margin-right: 10px;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-family: monospace;
	}
	th,
	td {
		text-align: right;
		padding: 2px 8px;
	}
	th:last-child,
	td.name {
		text-align: left;
	}
</style>
