<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<dt>{@render children()}</dt>

<style>
	dt {
		font-weight: bold;
	}
</style>
