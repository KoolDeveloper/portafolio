<script lang="ts">
	import Icon from '@iconify/svelte';

	interface Props {
		message: string;
		icon?: string;
	}

	let { message, icon = 'lucide:ghost' }: Props = $props();
</script>

<div class="p5-card mx-auto flex max-w-lg flex-col items-center gap-3 px-8 py-10 text-center">
	<Icon {icon} class="h-12 w-12 text-p5-red" />
	<p class="font-title text-2xl uppercase">{message}</p>
</div>
