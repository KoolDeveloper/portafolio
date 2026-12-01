<script lang="ts">
	import Icon from '@iconify/svelte';

	interface Props {
		message: string;
	}

	let { message }: Props = $props();
</script>

<p
	role="status"
	class="mb-8 inline-flex -rotate-1 items-center gap-2 bg-p5-yellow px-4 py-2 font-sans font-black text-p5-black shadow-[5px_5px_0_var(--color-p5-red)]"
>
	<Icon icon="lucide:check" class="h-5 w-5" />
	{message}
</p>
