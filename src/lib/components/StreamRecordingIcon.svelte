<script lang="ts">
	import recordingIcon from '#lib/assets/icons/recording.svg';
	import Tooltip from '#lib/components/Tooltip.svelte';
</script>

<Tooltip text="Recording">
	<img src={recordingIcon} alt="Recording" />
</Tooltip>

<style>
	img {
		width: 16px;
		height: 16px;
	}
</style>
