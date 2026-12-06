<script lang="ts">
	let { errors = [], spinner = false }: { errors?: string[]; spinner?: boolean } = $props();
</script>

<div class="component">
	{#if errors.length > 0}
		<div>
			<p>Cannot connect to MediaMTX:</p>
			<ul>
				{#each errors as error (error)}
					<li>{error}</li>
				{/each}
			</ul>
		</div>
	{:else}
		<div>
			{#if spinner}
				<div class="spinner"></div>
			{/if}
			Loading...
		</div>
	{/if}
</div>

<style>
	.component {
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
		text-align: center;
	}
	.spinner {
		width: 32px;
		height: 32px;
		margin: 0 auto 12px;
		border: 4px solid color-mix(in srgb, currentColor 25%, transparent);
		border-top-color: currentColor;
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
