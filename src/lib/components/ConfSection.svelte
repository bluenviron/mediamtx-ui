<script lang="ts">
	import type { Snippet } from 'svelte';

	import ConfTable from './ConfTable.svelte';

	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<section>
	<h2>{title}</h2>
	<ConfTable {children} />
</section>

<style>
	section {
		margin-bottom: 40px;
	}
	section:not(:has(:global([data-conf-param]))) {
		display: none;
	}
</style>
