<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children, class: className }: { children: Snippet; class?: string } = $props();
</script>

<td class={className}>{@render children()}</td>

<style>
	td {
		padding: 10px;
		text-align: left;
	}
	td:has(:global(.entity-link)) {
		position: relative;
	}
	td:has(:global(.entity-link:hover)) {
		background: rgba(128, 128, 128, 0.15);
	}
</style>
