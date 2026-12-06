<script lang="ts">
	import type { Snippet } from 'svelte';

	import MenuBar from '#lib/components/MenuBar.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="layout">
	<MenuBar />
	<main>
		{@render children()}
	</main>
</div>

<style>
	.layout {
		min-height: 100%;
		display: flex;
	}
	main {
		position: relative;
		padding: 50px 50px;
		flex-grow: 1;
	}
</style>
