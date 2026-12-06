<script module lang="ts">
	type Trigger = { readonly hasText: boolean };

	let hovered = $state.raw<Trigger>();
	let focused = $state.raw<Trigger>();
</script>

<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';

	let {
		text,
		class: className,
		children
	}: { text?: string; class?: string; children: Snippet } = $props();

	const viewportPadding = 8;
	const trigger = {
		get hasText() {
			return Boolean(text);
		}
	};
	let anchor: HTMLSpanElement;
	let box = $state<HTMLSpanElement>();
	let dismissed = $state(false);
	const active = $derived((hovered?.hasText ? hovered : focused) === trigger);

	const clearHover = () => {
		if (hovered === trigger) {
			hovered = undefined;
		}
	};

	const clearFocus = () => {
		if (focused === trigger) {
			focused = undefined;
		}
	};

	const onPointerEnter = (event: PointerEvent) => {
		if (event.pointerType !== 'touch') {
			dismissed = false;
			hovered = trigger;
		}
	};

	const onPointerLeave = (event: PointerEvent) => {
		if (event.pointerType !== 'touch') {
			clearHover();
		}
	};

	const onFocusIn = (event: FocusEvent) => {
		if (event.target instanceof Element && event.target.matches(':focus-visible')) {
			dismissed = false;
			focused = trigger;
		}
	};

	const position = (popup: HTMLSpanElement) => {
		const { clientWidth, clientHeight } = document.documentElement;
		const rect = anchor.getBoundingClientRect();
		if (
			rect.bottom <= 0 ||
			rect.top >= clientHeight ||
			rect.right <= 0 ||
			rect.left >= clientWidth
		) {
			popup.hidePopover();
			return;
		}

		if (!popup.matches(':popover-open')) {
			popup.showPopover();
		}
		const { width, height } = popup.getBoundingClientRect();
		const left = rect.left + (rect.width - width) / 2;
		const top = rect.top - height >= viewportPadding ? rect.top - height : rect.bottom;
		popup.style.left = `${Math.max(viewportPadding, Math.min(left, clientWidth - width - viewportPadding))}px`;
		popup.style.top = `${Math.max(viewportPadding, Math.min(top, clientHeight - height - viewportPadding))}px`;
	};

	$effect(() => {
		if (box && text) {
			position(box);
		}
	});

	$effect(() => {
		const popup = box;
		if (!popup) {
			return;
		}

		const controller = new AbortController();
		const { signal } = controller;
		const reposition = () => position(popup);
		window.addEventListener('resize', reposition, { signal });
		document.addEventListener('scroll', reposition, { capture: true, signal });
		document.addEventListener(
			'fullscreenchange',
			() => {
				popup.hidePopover();
				reposition();
			},
			{ signal }
		);
		window.addEventListener(
			'keydown',
			(event) => {
				if (event.key === 'Escape' && popup.matches(':popover-open')) {
					dismissed = true;
				}
			},
			{ signal }
		);
		return () => controller.abort();
	});

	onDestroy(() => {
		clearHover();
		clearFocus();
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions (the wrapper observes hover and focus without acting as a control) -->
<span
	class={['trigger', className]}
	bind:this={anchor}
	onpointerenter={onPointerEnter}
	onpointerleave={onPointerLeave}
	onfocusin={onFocusIn}
	onfocusout={clearFocus}
>
	{@render children()}
	{#if text && active && !dismissed}
		<span class="tooltip" popover="manual" aria-hidden="true" bind:this={box}>{text}</span>
	{/if}
</span>

<style>
	.trigger {
		display: inline-flex;
	}
	.trigger > :global(button:disabled) {
		pointer-events: none;
	}
	.tooltip {
		position: fixed;
		inset: auto;
		margin: 0;
		width: max-content;
		max-width: min(22rem, calc(100vw - 16px));
		padding: 5px 8px;
		border: 1px solid #525252;
		border-radius: 4px;
		background: #262626;
		color: #fff;
		box-shadow: 0 2px 8px rgb(0 0 0 / 40%);
		font-size: 0.8rem;
		line-height: 1.4;
		overflow-wrap: anywhere;
	}
</style>
