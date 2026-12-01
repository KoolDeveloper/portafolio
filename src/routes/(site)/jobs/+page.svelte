<script lang="ts">
	import Icon from '@iconify/svelte';
	import SectionHeading from '#lib/components/p5/SectionHeading.svelte';
	import EmptyState from '#lib/components/p5/EmptyState.svelte';
	import { formatMonth, splitList } from '#lib/content/fields.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Jobs · {data.profile.name}</title>
</svelte:head>

<SectionHeading
	title="Jobs"
	tag="Archetypes"
	icon="lucide:swords"
	subtitle={m.jobs_subtitle()}
	seed={4}
/>

{#if data.jobs.length === 0}
	<EmptyState message={m.jobs_empty()} />
{:else}
	<ol class="relative flex flex-col gap-14 md:gap-20">
		<!-- timeline spine -->
		<span
			aria-hidden="true"
			class="absolute top-0 bottom-0 left-3 w-2 -skew-x-6 bg-p5-red md:left-1/2 md:-translate-x-1/2"
		></span>

		{#each data.jobs as job, i (job.id)}
			{@const right = i % 2 === 1}
			<li class="relative pl-12 md:w-1/2 md:pl-0 {right ? 'md:ml-auto md:pl-14' : 'md:pr-14'}">
				<!-- node on the spine -->
				<span
					aria-hidden="true"
					class="absolute top-6 left-0 h-8 w-8 rotate-45 border-4 border-p5-black bg-p5-yellow md:top-8 {right
						? 'md:-left-4'
						: 'md:right-[-1rem] md:left-auto'}"
				></span>

				<article class="p5-card {i % 3 === 1 ? 'p5-card-light' : ''} px-6 py-6 sm:px-8">
					<p
						class="absolute -top-4 right-4 m-0 rotate-2 bg-p5-black px-3 py-0.5 font-pixeled text-lg tracking-widest text-p5-yellow shadow-[3px_3px_0_var(--color-p5-red)]"
					>
						{formatMonth(job.startDate)} — {job.endDate
							? formatMonth(job.endDate)
							: m.jobs_present()}
					</p>

					<h2 class="m-0 text-3xl uppercase sm:text-4xl">{job.role}</h2>
					<p
						class="mt-1 mb-0 flex flex-wrap items-center gap-x-3 font-sans text-sm font-black tracking-widest uppercase"
					>
						<span class="text-p5-red">{job.company}</span>
						{#if job.location}
							<span class="inline-flex items-center gap-1 opacity-70">
								<Icon icon="lucide:map-pin" class="h-3.5 w-3.5" />{job.location}
							</span>
						{/if}
					</p>

					{#if job.description}
						<p class="selectable p5-prose mt-4 mb-0">{job.description}</p>
					{/if}

					{#if job.highlights}
						<ul class="mt-4 flex flex-col gap-2 font-sans">
							{#each splitList(job.highlights, /\r?\n/) as highlight, hi (hi)}
								<li class="selectable flex gap-2">
									<Icon icon="lucide:star" class="mt-1 h-4 w-4 shrink-0 text-p5-red" />
									<span>{highlight}</span>
								</li>
							{/each}
						</ul>
					{/if}

					{#if job.tech}
						<div class="mt-5 flex flex-wrap gap-2">
							{#each splitList(job.tech) as t (t)}
								<span class="p5-chip {i % 3 === 1 ? 'bg-p5-black! text-p5-white!' : ''}">{t}</span>
							{/each}
						</div>
					{/if}
				</article>
			</li>
		{/each}
	</ol>
{/if}
