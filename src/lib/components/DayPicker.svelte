<script lang="ts">
	import calendarIcon from '#lib/assets/icons/calendar.svg';
	import nextIcon from '#lib/assets/icons/page-next.svg';
	import previousIcon from '#lib/assets/icons/page-previous.svg';
	import { addDays, startOfDay, startOfMonth } from '#lib/days.ts';

	import Button from './Button.svelte';

	let {
		value,
		availableDays,
		now,
		onSelect
	}: {
		value: number | null;
		availableDays: ReadonlySet<number>;
		now: number;
		onSelect: (dayMs: number | null) => void;
	} = $props();

	const POPUP_GAP = 6;
	const DAYS_PER_WEEK = 7;
	// always show the maximum number of weeks, so that the height does not change between months
	const WEEKS = 6;

	const popupID = $props.id();
	let anchor: HTMLSpanElement;
	let popup: HTMLDivElement;
	let position = $state({ right: 0, bottom: 0 });
	let requestedMonth = $state<number>();

	const today = $derived(startOfDay(now));
	const month = $derived(requestedMonth ?? startOfMonth(value ?? now));
	const firstMonth = $derived(startOfMonth(Math.min(now, ...availableDays)));
	const lastMonth = $derived(startOfMonth(now));

	// null is a cell which is outside of the month
	const cells = $derived.by(() => {
		const leadingCells = (new Date(month).getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
		return Array.from({ length: WEEKS * DAYS_PER_WEEK }, (_, i) => {
			const day = addDays(month, i - leadingCells);
			return startOfMonth(day) === month ? day : null;
		});
	});

	// 2024-01-01 is a monday
	const weekdays = Array.from({ length: DAYS_PER_WEEK }, (_, i) =>
		new Date(2024, 0, 1 + i).toLocaleDateString([], { weekday: 'short' })
	);

	const onBeforeToggle = (event: ToggleEvent) => {
		if (event.newState !== 'open') {
			return;
		}
		requestedMonth = undefined;
		// relative to the document and not to the viewport, so that the popup follows scrolling
		const { clientWidth, clientHeight } = document.documentElement;
		const rect = anchor.getBoundingClientRect();
		position = {
			right: clientWidth - rect.right - window.scrollX,
			bottom: clientHeight - rect.top - window.scrollY + POPUP_GAP
		};
	};

	const select = (day: number | null) => {
		popup.hidePopover();
		onSelect(day);
	};
</script>

<span class="anchor" bind:this={anchor}>
	<Button icon={calendarIcon} popovertarget={popupID}>
		{value === null ? 'Pick a day' : new Date(value).toLocaleDateString()}
	</Button>
</span>

<div
	id={popupID}
	class="popup"
	popover="auto"
	role="dialog"
	aria-label="Pick a day"
	bind:this={popup}
	onbeforetoggle={onBeforeToggle}
	style:right="{position.right}px"
	style:bottom="{position.bottom}px"
>
	<div class="header">
		<Button
			compact
			ariaLabel="Previous month"
			icon={previousIcon}
			disabled={month <= firstMonth}
			onclick={() => (requestedMonth = startOfMonth(month, -1))}
		/>
		<span aria-live="polite">
			{new Date(month).toLocaleDateString([], { month: 'long', year: 'numeric' })}
		</span>
		<Button
			compact
			ariaLabel="Next month"
			icon={nextIcon}
			disabled={month >= lastMonth}
			onclick={() => (requestedMonth = startOfMonth(month, 1))}
		/>
	</div>
	<div class="grid">
		{#each weekdays as weekday (weekday)}
			<span class="weekday">{weekday}</span>
		{/each}
		{#each cells as day, i (i)}
			{#if day === null}
				<span></span>
			{:else}
				<button
					type="button"
					class={['day', { today: day === today, recorded: availableDays.has(day) }]}
					disabled={!availableDays.has(day)}
					aria-label={new Date(day).toLocaleDateString([], { dateStyle: 'full' })}
					aria-current={day === today ? 'date' : undefined}
					aria-pressed={day === value}
					onclick={() => select(day)}
				>
					{new Date(day).getDate()}
				</button>
			{/if}
		{/each}
	</div>
	{#if value !== null}
		<div class="footer">
			<Button compact onclick={() => select(null)}>Clear selection</Button>
		</div>
	{/if}
</div>

<style>
	.anchor {
		display: inline-flex;
	}
	.popup {
		position: absolute;
		inset: auto;
		margin: 0;
		padding: 16px;
		border: 1px solid #555;
		border-radius: 4px;
		background: rgb(32, 32, 32);
		color: white;
	}
	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 12px;
	}
	.footer {
		display: flex;
		justify-content: center;
		margin-top: 12px;
	}
	.header :global(img) {
		width: 14px;
		height: 14px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(7, 38px);
		grid-auto-rows: 38px;
		gap: 2px;
	}
	.weekday {
		align-self: center;
		text-align: center;
		color: #999;
		font-size: 12px;
	}
	.day {
		position: relative;
		appearance: none;
		padding: 0 0 4px;
		border: 1px solid transparent;
		border-radius: 4px;
		background: transparent;
		color: inherit;
		font: inherit;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.day:disabled {
		color: #777;
		cursor: not-allowed;
	}
	.day:enabled:hover {
		background: rgb(255 255 255 / 10%);
	}
	.day.today {
		border-color: #666;
	}
	.day[aria-pressed='true'] {
		background: rgb(255 255 255 / 20%);
	}
	.day.recorded::after {
		content: '';
		position: absolute;
		bottom: 5px;
		left: 50%;
		width: 5px;
		height: 5px;
		margin-left: -2.5px;
		border-radius: 50%;
		background: #1399f2;
	}
</style>
