<script lang="ts">
	import { resolve } from '$app/paths';

	import LivePlayer from '#lib/components/LivePlayer.svelte';
	import { ALL_VIEW } from '#lib/config.ts';

	import StreamIcons from './StreamIcons.svelte';

	let {
		name,
		view = ALL_VIEW,
		gridRow,
		gridColumn
	}: { name: string; view?: string; gridRow?: string; gridColumn?: string } = $props();
</script>

<div class="component" style:grid-row={gridRow} style:grid-column={gridColumn}>
	<div class="video">
		<a
			class="inner"
			href={resolve('/streams/[view]/[name]', {
				view: encodeURIComponent(view),
				name: encodeURIComponent(name)
			})}
			title={name}
		>
			<LivePlayer {name} />
		</a>
	</div>
	<div class="bottom-bar">
		<span class="name">{name}</span>
		<StreamIcons {name} />
	</div>
</div>

<style>
	.component {
		background: black;
		display: flex;
		flex-direction: column;
		border-radius: 5px;
	}
	.video {
		flex: 1;
		padding: 20px;
	}
	.bottom-bar {
		position: relative;
		flex-shrink: 0;
		height: 2rem;
		padding-inline: 3.25rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	a.inner {
		display: block;
		width: 100%;
		height: 100%;
	}
	a.inner > :global(*) {
		pointer-events: none;
	}
</style>
