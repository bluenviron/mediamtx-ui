<script lang="ts">
	import { resolve } from '$app/paths';

	import { ALL_VIEW } from '#lib/config.ts';

	import ExternalLink from './ExternalLink.svelte';

	let { name, view = ALL_VIEW }: { name: string; view?: string } = $props();
</script>

{#if name}
	<ExternalLink
		href={resolve('/streams/[view]/[name]', {
			view: encodeURIComponent(view),
			name: encodeURIComponent(name)
		})}
		label={name}
	/>
{:else}
	-
{/if}
