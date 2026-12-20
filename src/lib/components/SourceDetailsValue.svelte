<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<dd>{@render children()}</dd>

<style>
	dd {
		margin: 0;
	}
</style>
