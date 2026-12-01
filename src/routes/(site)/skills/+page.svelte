<script lang="ts">
	import Icon from '@iconify/svelte';
	import SectionHeading from '#lib/components/p5/SectionHeading.svelte';
	import RankMeter from '#lib/components/p5/RankMeter.svelte';
	import EmptyState from '#lib/components/p5/EmptyState.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { skillCategoryLabel } from '#lib/i18n.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Skills · {data.profile.name}</title>
</svelte:head>

<SectionHeading
	title="Skills"
	tag="Abilities"
	icon="lucide:sparkles"
	subtitle={m.skills_subtitle()}
	seed={2}
/>

{#if data.groups.length === 0}
	<EmptyState message={m.skills_empty()} />
{:else}
	<div class="grid gap-12 md:grid-cols-2">
		{#each data.groups as group, gi (group.value)}
			<section
				class="p5-card px-6 py-7 sm:px-8 {gi % 2 ? 'md:mt-10' : ''}"
				aria-labelledby="cat-{group.value}"
			>
				<h2
					id="cat-{group.value}"
					class="absolute -top-5 left-4 m-0 -rotate-3 bg-p5-red px-4 py-1 text-2xl text-p5-white uppercase shadow-[4px_4px_0_var(--color-p5-black)]"
				>
					{skillCategoryLabel(group.value)}
				</h2>

				<ul class="mt-4 flex flex-col gap-5">
					{#each group.skills as skill (skill.id)}
						<li class="flex flex-wrap items-center justify-between gap-3">
							<span class="inline-flex items-center gap-3 font-title text-2xl uppercase">
								<span
									class="grid h-11 w-11 shrink-0 place-items-center bg-p5-white text-p5-black [clip-path:polygon(10%_0,100%_8%,90%_100%,0_92%)]"
								>
									{#if skill.icon}
										<Icon icon={skill.icon} class="h-6 w-6" />
									{:else}
										<span class="font-pixeled text-xl">{skill.name.charAt(0)}</span>
									{/if}
								</span>
								{skill.name}
							</span>
							<RankMeter level={skill.level} />
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
{/if}
