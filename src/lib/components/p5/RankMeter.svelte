<script lang="ts">
	interface Props {
		level: number;
		max?: number;
	}

	let { level, max = 10 }: Props = $props();

	const clamped = $derived(Math.max(0, Math.min(max, level)));
</script>

<div
	class="flex items-center gap-3"
	role="meter"
	aria-valuemin={0}
	aria-valuemax={max}
	aria-valuenow={clamped}
	aria-label="Rank"
>
	<div class="flex gap-[3px]" aria-hidden="true">
		{#each { length: max }, i (i)}
			<span
				class="h-3.5 w-2.5 -skew-x-12 sm:w-3 {i < clamped
					? i === max - 1
						? 'bg-p5-yellow'
						: 'bg-p5-red'
					: 'bg-p5-white/15'}"
			></span>
		{/each}
	</div>
	<span
		class="min-w-[4.5rem] font-pixeled text-lg leading-none tracking-wider {clamped >= max
			? 'text-p5-yellow'
			: 'text-p5-white'}"
	>
		{clamped >= max ? 'RANK MAX' : `RANK ${clamped}`}
	</span>
</div>
