<script lang="ts">
	import Icon from '@iconify/svelte';
	import ExternalLink from '#lib/components/p5/ExternalLink.svelte';
	import { resolve } from '$app/paths';
	import bglogo from '#lib/assets/bglogo.avif';
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import RankMeter from '#lib/components/p5/RankMeter.svelte';
	import { splitList } from '#lib/content/fields.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const profile = $derived(data.profile);

	const stats = $derived([
		{ label: 'Skills', value: data.stats.skills, href: resolve('/(site)/skills') },
		{ label: m.home_stat_jobs(), value: data.stats.jobs, href: resolve('/(site)/jobs') },
		{ label: m.home_stat_projects(), value: data.stats.projects, href: resolve('/(site)/projects') }
	]);
</script>

<svelte:head>
	<title>{profile.name} · {profile.title}</title>
	<meta name="description" content={profile.tagline || profile.title} />
</svelte:head>

<!-- HERO -->
<section class="relative grid min-h-[70vh] items-center gap-10 pb-16 md:grid-cols-[1.4fr_1fr]">
	<div class="relative z-10 flex flex-col items-start gap-6">
		<span class="p5-tag">
			<Icon icon="lucide:radio" class="h-3.5 w-3.5" />
			{profile.available ? m.home_available() : m.home_busy()}
		</span>

		<h1 class="m-0">
			<RansomText text={profile.name} size="xl" />
		</h1>

		{#if profile.codename}
			<p class="-mt-2 font-pixeled text-2xl tracking-[0.35em] text-p5-yellow">
				A.K.A. “{profile.codename.toUpperCase()}”
			</p>
		{/if}

		<p
			class="-rotate-2 bg-p5-white px-5 py-2 font-title text-3xl text-p5-black uppercase shadow-[8px_8px_0_var(--color-p5-red)] sm:text-4xl"
		>
			{profile.title}
		</p>

		{#if profile.tagline}
			<p
				class="selectable max-w-xl font-quote text-base leading-relaxed text-p5-white/90 sm:text-lg"
			>
				{profile.tagline}
			</p>
		{/if}

		<div class="mt-2 flex flex-wrap gap-4">
			<a href={resolve('/(site)/projects')} class="p5-btn">
				<Icon icon="lucide:target" class="h-5 w-5" />
				{m.home_cta_projects()}
			</a>
			<a href={resolve('/(site)/contact')} class="p5-btn p5-btn-ghost">
				<Icon icon="lucide:mail" class="h-5 w-5" />
				{m.home_cta_contact()}
			</a>
		</div>
	</div>

	<!-- Visual: stacked slanted plates with the background logo -->
	<div aria-hidden="true" class="relative mx-auto hidden aspect-square w-full max-w-sm md:block">
		<div
			class="absolute inset-4 rotate-6 bg-p5-white [clip-path:polygon(8%_0,100%_6%,92%_100%,0_94%)]"
		></div>
		<div
			class="absolute inset-8 -rotate-3 bg-p5-red [clip-path:polygon(0_4%,94%_0,100%_96%,6%_100%)]"
		></div>
		<div
			class="absolute inset-12 rotate-2 overflow-hidden bg-p5-black [clip-path:polygon(6%_0,100%_8%,94%_100%,0_92%)]"
		>
			<enhanced:img
				src={bglogo}
				alt=""
				class="h-full w-full object-cover opacity-80 mix-blend-screen"
			/>
		</div>
	</div>
</section>

<!-- STATS -->
<section aria-label={m.home_stats()} class="grid gap-6 pb-20 sm:grid-cols-3">
	{#each stats as stat, i (stat.label)}
		<a
			href={stat.href}
			class="p5-card group flex items-end justify-between px-6 py-5 transition-transform hover:-translate-y-1 hover:-rotate-1 {i ===
			1
				? 'p5-card-light'
				: ''}"
		>
			<span class="font-title text-2xl uppercase">{stat.label}</span>
			<span class="font-pixeled text-6xl leading-none text-p5-red group-hover:text-p5-yellow">
				{String(stat.value).padStart(2, '0')}
			</span>
		</a>
	{/each}
</section>

<!-- ABOUT -->
{#if profile.bio}
	<section class="grid gap-10 pb-20 md:grid-cols-[auto_1fr]" aria-labelledby="about-title">
		<h2 id="about-title" class="m-0 md:pt-2">
			<RansomText text={m.home_about()} size="md" seed={3} />
		</h2>
		<div class="p5-card p5-card-light px-7 py-6">
			<p class="selectable p5-prose m-0 text-lg">{profile.bio}</p>
		</div>
	</section>
{/if}

<!-- TOP SKILLS -->
{#if data.topSkills.length}
	<section class="pb-20" aria-labelledby="skills-title">
		<div class="mb-8 flex flex-wrap items-end justify-between gap-4">
			<h2 id="skills-title" class="m-0">
				<RansomText text={m.home_top_skills()} size="md" seed={5} />
			</h2>
			<a href={resolve('/(site)/skills')} class="p5-btn p5-btn-dark">
				{m.home_all()}
				<Icon icon="lucide:arrow-right" class="h-5 w-5" />
			</a>
		</div>
		<ul class="grid gap-x-10 gap-y-5 sm:grid-cols-2">
			{#each data.topSkills as skill (skill.id)}
				<li
					class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-p5-white/15 pb-3"
				>
					<span class="inline-flex items-center gap-3 font-title text-2xl uppercase">
						{#if skill.icon}<Icon icon={skill.icon} class="h-7 w-7" />{/if}
						{skill.name}
					</span>
					<RankMeter level={skill.level} />
				</li>
			{/each}
		</ul>
	</section>
{/if}

<!-- FEATURED PROJECTS -->
{#if data.featured.length}
	<section class="pb-10" aria-labelledby="featured-title">
		<div class="mb-10 flex flex-wrap items-end justify-between gap-4">
			<h2 id="featured-title" class="m-0">
				<RansomText text={m.home_featured()} size="md" seed={1} />
			</h2>
			<a href={resolve('/(site)/projects')} class="p5-btn p5-btn-dark">
				{m.home_see_all()}
				<Icon icon="lucide:arrow-right" class="h-5 w-5" />
			</a>
		</div>
		<ul class="grid gap-10 md:grid-cols-3">
			{#each data.featured as project, i (project.id)}
				<li class="p5-card flex flex-col gap-3 px-6 py-6 {i % 2 ? 'md:translate-y-6' : ''}">
					<span class="font-pixeled text-xl text-p5-red">#{String(i + 1).padStart(2, '0')}</span>
					<h3 class="m-0 text-3xl uppercase">{project.title}</h3>
					<p class="selectable m-0 font-sans text-p5-white/85">{project.summary}</p>
					<div class="mt-auto flex flex-wrap gap-2 pt-2">
						{#each splitList(project.tech).slice(0, 4) as t (t)}
							<span class="p5-chip">{t}</span>
						{/each}
					</div>
					{#if project.liveUrl || project.repoUrl}
						<ExternalLink
							href={project.liveUrl || project.repoUrl}
							class="inline-flex items-center gap-1.5 self-start font-sans text-sm font-black tracking-widest text-p5-yellow uppercase hover:underline"
						>
							{m.home_open()}
							<Icon icon="lucide:external-link" class="h-4 w-4" />
						</ExternalLink>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}
