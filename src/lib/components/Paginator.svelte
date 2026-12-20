<script lang="ts">
	import { page as currentPage } from '$app/state';

	import nextIcon from '#lib/assets/icons/page-next.svg';
	import previousIcon from '#lib/assets/icons/page-previous.svg';
	import Button from '#lib/components/Button.svelte';
	import { cloneSearchParams, ITEMS_PER_PAGE } from '#lib/pagination.ts';

	let {
		page,
		itemCount,
		itemsPerPage = ITEMS_PER_PAGE,
		range,
		param = 'page'
	}: {
		page: number;
		itemCount: number;
		itemsPerPage?: number;
		range?: { offset: number; length: number };
		param?: string;
	} = $props();

	const offset = $derived(range?.offset ?? page * itemsPerPage);
	const end = $derived(offset + (range?.length ?? itemsPerPage));
	const hasItems = $derived(offset < itemCount);
	const firstItem = $derived(hasItems ? offset + 1 : 0);
	const lastItem = $derived(hasItems ? Math.min(end, itemCount) : 0);
	const canGoBack = $derived(page > 0);
	const canGoForward = $derived(end < itemCount);

	const hrefFor = (n: number) => {
		const params = cloneSearchParams(currentPage.url.searchParams);
		params.set(param, String(n));
		return `${currentPage.url.pathname}?${params}`;
	};
</script>

<div class="paginator">
	<span>{firstItem}-{lastItem} of {itemCount}</span>

	<Button
		ariaLabel="Previous page"
		icon={previousIcon}
		disabled={!canGoBack}
		href={hrefFor(page - 1)}
	/>
	<Button ariaLabel="Next page" icon={nextIcon} disabled={!canGoForward} href={hrefFor(page + 1)} />
</div>

<style>
	.paginator {
		min-width: 100px;
		height: 40px;
		display: flex;
		gap: 10px;
		align-items: center;
	}
	span {
		margin-right: 10px;
	}
	.paginator :global(a) {
		padding-inline: 10px;
	}
	.paginator :global(img) {
		width: 16px;
		height: 16px;
	}
</style>
