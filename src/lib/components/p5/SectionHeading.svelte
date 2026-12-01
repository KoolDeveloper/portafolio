<script lang="ts">
	import Icon from '@iconify/svelte';
	import RansomText from './RansomText.svelte';

	interface Props {
		title: string;
		tag: string;
		icon?: string;
		subtitle?: string;
		seed?: number;
	}

	let { title, tag, icon, subtitle, seed = 0 }: Props = $props();
</script>

<header class="relative mb-14 flex flex-col items-start gap-4">
	<!-- red slash behind the title -->
	<span
		aria-hidden="true"
		class="pointer-events-none absolute top-6 -left-6 -z-10 h-16 w-[70%] max-w-xl -rotate-3 bg-p5-red/80 [clip-path:polygon(0_20%,100%_0,96%_100%,3%_85%)]"
	></span>

	<span class="p5-tag">
		{#if icon}<Icon {icon} class="h-3.5 w-3.5" />{/if}
		{tag}
	</span>

	<h1 class="m-0">
		<RansomText text={title} size="lg" {seed} />
	</h1>

	{#if subtitle}
		<p
			class="mt-2 max-w-2xl -rotate-1 bg-p5-black px-4 py-2 font-sans text-base text-p5-white shadow-[5px_5px_0_var(--color-p5-red)] sm:text-lg"
		>
			{subtitle}
		</p>
	{/if}
</header>
