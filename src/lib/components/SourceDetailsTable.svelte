<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<dl>
	{@render children()}
</dl>

<style>
	dl {
		display: grid;
		grid-template-columns: max-content max-content;
		gap: 8px 20px;
		justify-content: center;
		margin: 0;
		text-align: left;
	}
</style>
