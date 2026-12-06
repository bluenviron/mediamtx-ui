<script lang="ts">
	import { QueryClient, QueryClientProvider } from '@tanstack/svelte-query';
	import { onMount } from 'svelte';

	import favicon from '#lib/assets/favicon.svg';
	import { checkBackend } from '#lib/checkBackend.ts';
	import Layout from '#lib/components/Layout.svelte';
	import Loading from '#lib/components/Loading.svelte';

	import type { LayoutProps } from './$types';

	import 'normalize.css';
	import '@fontsource-variable/figtree';
	import './global.css';

	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				// disable default 3-times retry for queries
				retry: false
			}
		}
	});

	let { children }: LayoutProps = $props();

	let loaded = $state(false);
	let errors = $state<string[]>([]);

	onMount(async () => {
		errors = await checkBackend();
		loaded = errors.length === 0;
	});
</script>

<svelte:head>
	<title>MediaMTX UI</title>
	<link rel="icon" href={favicon} />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<meta name="text-scale" content="scale" />
</svelte:head>

<QueryClientProvider client={queryClient}>
	{#if !loaded}
		<Loading spinner {errors} />
	{:else}
		<Layout>
			{@render children()}
		</Layout>
	{/if}
</QueryClientProvider>
