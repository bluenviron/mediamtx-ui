<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<thead>{@render children()}</thead>

<style>
	thead {
		border-bottom: 1px solid rgb(255 255 255 / 14%);
		color: rgb(255 255 255 / 72%);
	}
</style>
