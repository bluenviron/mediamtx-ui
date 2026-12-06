<script lang="ts">
	import externalLinkIcon from '#lib/assets/icons/external-link.svg';

	let { href, label }: { href: string; label: string } = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- href is resolved by the caller -->
<a
	{href}
	target="_blank"
	rel="noopener"
	aria-label={`${label} (opens in a new tab or window)`}
	title="Opens in a new tab or window"
>
	{label}
	<img src={externalLinkIcon} alt="" />
</a>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	a {
		display: inline-flex;
		align-items: center;
		gap: 0.35em;
		text-decoration: underline;
	}
	img {
		width: 1em;
		height: 1em;
		flex-shrink: 0;
	}
</style>
