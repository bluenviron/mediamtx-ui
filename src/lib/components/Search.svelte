<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onDestroy } from 'svelte';

	import clearIcon from '#lib/assets/icons/search-clear.svg';
	import searchIcon from '#lib/assets/icons/search.svg';
	import { cloneSearchParams, searchFromURL } from '#lib/pagination.ts';

	const DEBOUNCE_MS = 300;

	let value = $state(searchFromURL(page.url));
	let input = $state<HTMLInputElement>();
	let timer: ReturnType<typeof setTimeout> | undefined;

	const applySearch = () => {
		const params = cloneSearchParams(page.url.searchParams);
		params.delete('page');
		if (value === '') {
			params.delete('search');
		} else {
			params.set('search', value);
		}
		const query = params.size > 0 ? `?${params}` : '';
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- href is built from the current URL
		goto(`${page.url.pathname}${query}`, { replace: true, reset: false });
	};

	const onInput = () => {
		clearTimeout(timer);
		timer = setTimeout(applySearch, DEBOUNCE_MS);
	};

	const clearSearch = () => {
		clearTimeout(timer);
		value = '';
		input?.focus();
		applySearch();
	};

	onDestroy(() => clearTimeout(timer));
</script>

<div class="search">
	<input
		type="search"
		placeholder="Search"
		aria-label="Search"
		bind:this={input}
		bind:value
		oninput={onInput}
	/>
	{#if value !== ''}
		<button type="button" aria-label="Clear search" onclick={clearSearch}>
			<img src={clearIcon} alt="" />
		</button>
	{:else}
		<img class="search-icon" src={searchIcon} alt="" />
	{/if}
</div>

<style>
	.search {
		position: relative;
		width: 250px;
		height: 40px;
	}
	input {
		width: 100%;
		height: 100%;
		appearance: none;
		padding: 0 32px 0 15px;
		border-radius: 4px;
		background: none;
		border: 1px solid #666;
		color: white;
	}
	input:focus {
		outline: none;
	}
	input:focus-visible {
		outline: 2px solid #999;
		outline-offset: 2px;
	}
	input::-webkit-search-cancel-button {
		display: none;
	}
	input::-ms-clear {
		display: none;
	}
	button {
		position: absolute;
		inset-block: 0;
		right: 0;
		width: 32px;
		padding: 0;
		border: 0;
		border-radius: 4px;
		background: transparent;
		cursor: pointer;
		display: grid;
		place-items: center;
	}
	img {
		width: 18px;
		height: 18px;
	}
	.search-icon {
		position: absolute;
		top: 50%;
		right: 8px;
		transform: translateY(-50%);
		pointer-events: none;
	}
</style>
