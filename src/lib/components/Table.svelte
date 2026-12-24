<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children, fixedLayout = false }: { children: Snippet; fixedLayout?: boolean } = $props();
</script>

<table class={{ 'fixed-layout': fixedLayout }}>
	{@render children()}
</table>

<style>
	table {
		width: 100%;
		border-collapse: collapse;
	}
	:global(:is(h1, h2, h3) + table) {
		margin-top: 16px;
	}
	table > :global(tbody > tr + tr) {
		border-top: 1px solid rgb(255 255 255 / 8%);
	}
	table > :global(:is(thead, tbody, tfoot) > tr > :is(th, td):first-child) {
		padding-inline-start: 0;
	}
	table > :global(:is(thead, tbody, tfoot) > tr > :is(th, td):last-child) {
		padding-inline-end: 0;
	}
	table > :global(:is(thead, tbody, tfoot):first-child > tr:first-child > :is(th, td)) {
		padding-block-start: 0;
	}
	.fixed-layout {
		overflow-wrap: anywhere;
		table-layout: fixed;
	}
</style>
