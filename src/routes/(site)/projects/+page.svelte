<script lang="ts">
	import Icon from '@iconify/svelte';
	import ExternalLink from '#lib/components/p5/ExternalLink.svelte';
	import SectionHeading from '#lib/components/p5/SectionHeading.svelte';
	import EmptyState from '#lib/components/p5/EmptyState.svelte';
	import { splitList } from '#lib/content/fields.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{m.nav_projects()} · {data.profile.name}</title>
</svelte:head>

<SectionHeading
	title={m.nav_projects()}
	tag="Missions"
	icon="lucide:target"
	subtitle={m.projects_subtitle()}
	seed={6}
/>

{#if data.projects.length === 0}
	<EmptyState message={m.projects_empty()} />
{:else}
	<ul class="grid gap-12 md:grid-cols-2">
		{#each data.projects as project, i (project.id)}
			<li class="p5-card flex flex-col {i % 2 ? 'md:mt-10' : ''}">
				{#if project.imageUrl}
					<div
						class="relative m-3 mb-0 aspect-video overflow-hidden bg-p5-black [clip-path:polygon(0_0,100%_3%,98%_100%,2%_96%)]"
					>
						<img
							src={project.imageUrl}
							alt={m.projects_screenshot({ title: project.title })}
							loading="lazy"
							class="h-full w-full object-cover grayscale-[35%] transition duration-300 hover:scale-105 hover:grayscale-0"
						/>
					</div>
				{/if}

				<div class="flex flex-1 flex-col gap-3 px-6 py-6 sm:px-8">
					{#if project.featured}
						<span class="p5-tag self-start">
							<Icon icon="lucide:star" class="h-3.5 w-3.5" />
							{m.projects_featured()}
						</span>
					{/if}

					<h2 class="m-0 text-3xl uppercase sm:text-4xl">{project.title}</h2>
					<p class="selectable m-0 font-sans font-bold text-p5-yellow">{project.summary}</p>

					{#if project.description}
						<p class="selectable p5-prose m-0 text-p5-white/85">{project.description}</p>
					{/if}

					{#if project.tech}
						<div class="flex flex-wrap gap-2 pt-1">
							{#each splitList(project.tech) as t (t)}
								<span class="p5-chip">{t}</span>
							{/each}
						</div>
					{/if}

					{#if project.liveUrl || project.repoUrl}
						<div class="mt-auto flex flex-wrap gap-3 pt-4">
							{#if project.liveUrl}
								<ExternalLink href={project.liveUrl} class="p5-btn">
									<Icon icon="lucide:external-link" class="h-5 w-5" /> Demo
								</ExternalLink>
							{/if}
							{#if project.repoUrl}
								<ExternalLink href={project.repoUrl} class="p5-btn p5-btn-ghost">
									<Icon icon="mdi:github" class="h-5 w-5" />
									{m.projects_code()}
								</ExternalLink>
							{/if}
						</div>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
{/if}
