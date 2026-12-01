<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { locales, localizeHref } from '#lib/paraglide/runtime.js';
	import './layout.css';
	import favicon from '#lib/assets/favicon.ico';
	import type { LayoutProps } from './$types';
	import { FOOTER_ICONS, HEADER_ICONS } from '#lib/components/layout/nav.ts';
	import PageLoader from '#lib/components/layout/PageLoader.svelte';

	let { children }: LayoutProps = $props();

	// Only covers the first load; client-side navigations keep the layout mounted.
	let loading = $state(true);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if loading}
	<!-- page.data is only readable during render on the server, so the list is built here -->
	<PageLoader
		icons={[...HEADER_ICONS, ...FOOTER_ICONS, ...(page.data.icons ?? [])]}
		onfinish={() => (loading = false)}
	/>
{/if}

{@render children()}

<div style="display:none">
	{#each locales as locale (locale)}
		<a href={resolve(localizeHref(page.url.pathname, { locale }) as Path)}>{locale}</a>
	{/each}
</div>
