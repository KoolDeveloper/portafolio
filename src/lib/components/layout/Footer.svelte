<script lang="ts">
	import Icon from '@iconify/svelte';
	import ExternalLink from '#lib/components/p5/ExternalLink.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { Profile } from '#lib/server/db/schema.ts';

	interface Props {
		profile: Profile;
	}

	let { profile }: Props = $props();

	const links = $derived(
		[
			{ href: profile.github, icon: 'mdi:github', label: 'GitHub' },
			{ href: profile.linkedin, icon: 'mdi:linkedin', label: 'LinkedIn' },
			{ href: profile.website, icon: 'lucide:globe', label: m.social_website() },
			{ href: profile.email ? `mailto:${profile.email}` : '', icon: 'lucide:mail', label: 'Email' }
		].filter((l) => l.href)
	);

	const year = new Date().getFullYear();
</script>

<footer class="relative mt-24 overflow-hidden">
	<!-- slanted red top edge -->
	<div
		aria-hidden="true"
		class="h-10 bg-p5-red [clip-path:polygon(0_70%,100%_0,100%_100%,0_100%)]"
	></div>

	<div class="bg-p5-red px-6 pb-10">
		<div
			class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 text-p5-black md:flex-row"
		>
			<div class="flex flex-col items-center gap-1 md:items-start">
				<p class="font-title text-3xl uppercase">{profile.name}</p>
				{#if profile.location}
					<p class="inline-flex items-center gap-1.5 font-sans text-sm font-bold">
						<Icon icon="lucide:map-pin" class="h-4 w-4" />
						{profile.location}
					</p>
				{/if}
			</div>

			{#if links.length}
				<ul class="flex gap-3">
					{#each links as link (link.label)}
						<li>
							<ExternalLink
								href={link.href}
								aria-label={link.label}
								class="grid h-12 w-12 place-items-center bg-p5-black text-p5-white transition-transform [clip-path:polygon(10%_0,100%_6%,90%_100%,0_92%)] hover:-rotate-6 hover:bg-p5-white hover:text-p5-black focus-visible:bg-p5-yellow focus-visible:text-p5-black focus-visible:outline-none"
							>
								<Icon icon={link.icon} class="h-6 w-6" />
							</ExternalLink>
						</li>
					{/each}
				</ul>
			{/if}

			<p class="font-pixeled text-lg tracking-[0.25em] uppercase">
				© {year} · {m.footer_tagline()}
			</p>
		</div>
	</div>
</footer>
