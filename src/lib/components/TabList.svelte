<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<ul class="tab-list" role="tablist">
	{@render children()}
</ul>

<style>
	ul.tab-list {
		list-style: none;
		padding: 0;
		margin: 0 0 40px;
		display: flex;
		border-radius: 4px;
		border: 1px solid #666;
	}
</style>
