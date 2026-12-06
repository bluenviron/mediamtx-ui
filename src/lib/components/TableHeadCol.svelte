<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children, class: className }: { children: Snippet; class?: string } = $props();
</script>

<th class={className}>{@render children()}</th>

<style>
	th {
		padding: 12px 10px;
		text-align: left;
		font-weight: normal;
	}
</style>
