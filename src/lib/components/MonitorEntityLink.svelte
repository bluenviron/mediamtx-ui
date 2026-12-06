<script lang="ts">
	import type { ResolvedPathname } from '$app/types';

	let { href, id }: { href: ResolvedPathname; id: string } = $props();
</script>

<a class="entity-link" {href}>{id}</a>

<style>
	a {
		text-decoration: underline;
	}
	a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
</style>
