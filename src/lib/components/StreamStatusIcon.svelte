<script lang="ts">
	import type { Path } from '#lib/services/api/paths/types.ts';

	import availableIcon from '#lib/assets/icons/available.svg';
	import offlineIcon from '#lib/assets/icons/offline.svg';
	import onlineIcon from '#lib/assets/icons/online.svg';
	import Tooltip from '#lib/components/Tooltip.svelte';

	let { path }: { path?: Path } = $props();

	const status = $derived(path?.online ? 'Online' : path?.available ? 'Available' : 'Offline');
	const icon = $derived(path?.online ? onlineIcon : path?.available ? availableIcon : offlineIcon);
	const since = $derived(
		path?.online ? path.onlineTime : path?.available ? path.availableTime : undefined
	);
	const tooltip = $derived(
		since
			? `${status} since ${new Date(since).toLocaleString()}`
			: status === 'Offline'
				? status
				: undefined
	);
</script>

<Tooltip text={tooltip}>
	<img src={icon} alt={tooltip ?? status} />
</Tooltip>

<style>
	img {
		width: 16px;
		height: 16px;
	}
</style>
