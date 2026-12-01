<script lang="ts">
	import Header from '#lib/components/layout/Header.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<!-- Decorative backdrop: two big diagonal slashes behind every page -->
<div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
	<div
		class="absolute top-[8%] -right-[30%] -left-[30%] h-[38vh] -rotate-[14deg] bg-gradient-to-r from-p5-red/0 via-p5-red/25 to-p5-red/0"
	></div>
	<div
		class="absolute -right-[30%] bottom-[-6%] -left-[30%] h-[14vh] rotate-[6deg] bg-p5-red/10"
	></div>
</div>

<Header />

<main id="main-content" class="relative mx-auto min-h-screen max-w-6xl px-5 pt-10 sm:px-8 md:pr-20">
	{@render children()}
</main>

<Footer profile={data.profile} />
