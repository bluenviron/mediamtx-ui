<script lang="ts">
	import type { Snippet } from 'svelte';

	import Button from './Button.svelte';

	let { href, children, icon }: { href: string; children: Snippet; icon?: string } = $props();
</script>

<Button {href} {children} {icon} />
