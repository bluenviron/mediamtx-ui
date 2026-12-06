<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import backIcon from '#lib/assets/icons/back.svg';
	import contentIcon from '#lib/assets/icons/content.svg';
	import forwardIcon from '#lib/assets/icons/forward.svg';
	import readersIcon from '#lib/assets/icons/readers.svg';
	import recordingsIcon from '#lib/assets/icons/recordings.svg';
	import sourceIcon from '#lib/assets/icons/source.svg';
	import BackLink from '#lib/components/BackLink.svelte';
	import Tab from '#lib/components/Tab.svelte';
	import TabContent from '#lib/components/TabContent.svelte';
	import TabList from '#lib/components/TabList.svelte';
	import { ALL_VIEW } from '#lib/config.ts';
	import { pathsQueries } from '#lib/services/api/paths/queries.ts';

	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let name = $derived(page.params.name ?? '');
	let view = $derived(page.params.view ?? ALL_VIEW);
	let encodedView = $derived(encodeURIComponent(view));
	let backLabel = $derived(view === ALL_VIEW ? 'Back to all streams' : `Back to ${view}`);
	// path names can contain slashes, which must not become separate URL segments
	let encodedName = $derived(encodeURIComponent(name));

	const path = createQuery(() => ({
		...pathsQueries.get(name),
		refetchInterval: 5_000
	}));

	const hasForwardDests = $derived((path.data?.forwardDestCount ?? 0) > 0);
</script>

<div class="page">
	<div class="top-bar">
		<h3>{name}</h3>
		<BackLink href={resolve('/streams/[view]', { view: encodedView })} icon={backIcon}>
			{backLabel}
		</BackLink>
	</div>

	<TabList>
		<Tab href={resolve('/streams/[view]/[name]', { view: encodedView, name: encodedName })}>
			<img class="tab-icon" src={contentIcon} alt="" />
			Content
		</Tab>
		<Tab href={resolve('/streams/[view]/[name]/source', { view: encodedView, name: encodedName })}>
			<img class="tab-icon" src={sourceIcon} alt="" />
			Source
		</Tab>
		<Tab href={resolve('/streams/[view]/[name]/readers', { view: encodedView, name: encodedName })}>
			<img class="tab-icon" src={readersIcon} alt="" />
			Readers
		</Tab>
		{#if hasForwardDests}
			<Tab
				href={resolve('/streams/[view]/[name]/forward', { view: encodedView, name: encodedName })}
			>
				<img class="tab-icon" src={forwardIcon} alt="" />
				Forward destinations
			</Tab>
		{/if}
		<Tab
			href={resolve('/streams/[view]/[name]/recordings', { view: encodedView, name: encodedName })}
		>
			<img class="tab-icon" src={recordingsIcon} alt="" />
			Manage recordings
		</Tab>
	</TabList>

	<TabContent>
		{@render children()}
	</TabContent>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		--remove-margin: 20px;
		margin: calc(var(--remove-margin) * -1) 0;
		height: calc(100% + var(--remove-margin) * 2);
	}
	.top-bar {
		display: flex;
		margin-bottom: 10px;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.tab-icon {
		width: 22px;
		height: 22px;
		flex-shrink: 0;
	}
</style>
