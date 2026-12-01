<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAnchorAttributes, 'href'> {
		/** Absolute http(s) or mailto: URL (validated when saved from the dashboard). */
		href: string;
		children: Snippet;
	}

	let { href, children, ...rest }: Props = $props();

	const isMail = $derived(href.startsWith('mailto:'));
</script>

<!-- External URLs never go through the router, so resolve() does not apply. -->
<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a {href} target={isMail ? undefined : '_blank'} rel="noopener noreferrer" {...rest}>
	{@render children()}
</a>
