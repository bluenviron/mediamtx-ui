<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="conf-view">
	{@render children()}
	<p class="empty">No matching parameters.</p>
</div>

<style>
	.conf-view:has(:global([data-conf-param])) > .empty {
		display: none;
	}
</style>
