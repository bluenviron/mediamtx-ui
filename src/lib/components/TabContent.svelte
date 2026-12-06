<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="tab-content" role="tabpanel">
	{@render children()}
</div>

<style>
	.tab-content {
		flex-grow: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}
</style>
