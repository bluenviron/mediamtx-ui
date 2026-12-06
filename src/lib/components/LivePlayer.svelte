<script lang="ts">
	import { LIVE_PROTOCOL } from '#lib/config.ts';

	let { name }: { name: string } = $props();

	const query =
		LIVE_PROTOCOL === 'moq' ? '' : `?${new URLSearchParams({ controls: 'false', muted: 'true' })}`;
	const url = $derived(`/${LIVE_PROTOCOL}/${name}/${query}`);
</script>

<!-- svelte-ignore a11y_missing_attribute (aria-label names the iframe without a browser tooltip) -->
<iframe
	aria-label={name}
	src={url}
	allow="autoplay; fullscreen"
	onload={(event) => {
		if (event.currentTarget instanceof HTMLIFrameElement) {
			event.currentTarget.contentDocument
				?.getElementById('video')
				?.style.setProperty('background', 'transparent');
		}
	}}
></iframe>

<style>
	iframe {
		width: 100%;
		height: 100%;
		border: 0;
	}
</style>
