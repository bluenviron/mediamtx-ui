<script lang="ts">
	let { colspan }: { colspan: number } = $props();
</script>

<tr>
	<td {colspan}>no entries</td>
</tr>

<style>
	td {
		padding: 50px 0;
		text-align: center;
	}
</style>
