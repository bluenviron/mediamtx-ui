<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';

	import Tab from '#lib/components/Tab.svelte';
	import TabContent from '#lib/components/TabContent.svelte';
	import TabList from '#lib/components/TabList.svelte';
	import { configQueries } from '#lib/services/api/config/queries.ts';

	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const globalConf = createQuery(() => configQueries.global());

	const PROTOCOLS = ['moq', 'webrtc', 'srt', 'rtsp', 'rtmp', 'hls'] as const;

	const currentProtocol = $derived(
		PROTOCOLS.find((protocol) => page.url.pathname === resolve(`/monitor/sessions/${protocol}`))
	);

	const serverDisabled = $derived(
		currentProtocol !== undefined &&
			globalConf.data !== undefined &&
			!globalConf.data[currentProtocol]
	);
</script>

<h1>Monitor sessions</h1>

<TabList>
	<Tab href={resolve('/monitor/sessions')}>Overview</Tab>
	{#if globalConf.data?.moq}
		<Tab href={resolve('/monitor/sessions/moq')}>Media-over-QUIC</Tab>
	{/if}
	{#if globalConf.data?.webrtc}
		<Tab href={resolve('/monitor/sessions/webrtc')}>WebRTC</Tab>
	{/if}
	{#if globalConf.data?.srt}
		<Tab href={resolve('/monitor/sessions/srt')}>SRT</Tab>
	{/if}
	{#if globalConf.data?.rtsp}
		<Tab href={resolve('/monitor/sessions/rtsp')}>RTSP</Tab>
	{/if}
	{#if globalConf.data?.rtmp}
		<Tab href={resolve('/monitor/sessions/rtmp')}>RTMP</Tab>
	{/if}
	{#if globalConf.data?.hls}
		<Tab href={resolve('/monitor/sessions/hls')}>HLS</Tab>
	{/if}
</TabList>

<div class="spacer"></div>

<TabContent>
	{#if globalConf.isError}
		<p>Error: {globalConf.error.message}</p>
	{:else if globalConf.data === undefined}
		<p>Loading…</p>
	{:else if serverDisabled}
		<p>The {currentProtocol?.toUpperCase()} server is disabled.</p>
	{:else}
		{@render children()}
	{/if}
</TabContent>

<style>
	.spacer {
		margin-bottom: 60px;
	}
</style>
