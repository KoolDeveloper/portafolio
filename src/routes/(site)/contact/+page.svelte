<script lang="ts">
	import Icon from '@iconify/svelte';
	import ExternalLink from '#lib/components/p5/ExternalLink.svelte';
	import { enhance } from '$app/forms';
	import SectionHeading from '#lib/components/p5/SectionHeading.svelte';
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import type { FieldValues } from '#lib/content/fields.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let sending = $state(false);

	const profile = $derived(data.profile);
	const errors = $derived<Record<string, string>>(form?.errors ?? {});
	const values = $derived<FieldValues>(form?.values ?? {});

	const socials = $derived(
		[
			{ href: profile.github, icon: 'mdi:github', label: 'GitHub' },
			{ href: profile.linkedin, icon: 'mdi:linkedin', label: 'LinkedIn' },
			{ href: profile.website, icon: 'lucide:globe', label: m.social_website() }
		].filter((s) => s.href)
	);
</script>

<svelte:head>
	<title>{m.nav_contact()} · {profile.name}</title>
</svelte:head>

<SectionHeading
	title={m.nav_contact()}
	tag="Calling"
	icon="lucide:mail"
	subtitle={m.contact_subtitle()}
	seed={7}
/>

<div class="grid gap-14 md:grid-cols-[1fr_1.4fr]">
	<aside class="flex flex-col gap-6">
		{#if profile.email}
			<ExternalLink
				href="mailto:{profile.email}"
				class="p5-card p5-card-red flex items-center gap-4 px-6 py-5 transition-transform hover:-rotate-1"
			>
				<Icon icon="lucide:mail" class="h-8 w-8 shrink-0" />
				<span class="font-sans text-lg font-black break-all">{profile.email}</span>
			</ExternalLink>
		{/if}

		{#each socials as social (social.label)}
			<ExternalLink
				href={social.href}
				class="p5-card flex items-center gap-4 px-6 py-4 transition-transform hover:translate-x-1 hover:-rotate-1"
			>
				<Icon icon={social.icon} class="h-7 w-7 shrink-0 text-p5-red" />
				<span class="font-title text-2xl uppercase">{social.label}</span>
			</ExternalLink>
		{/each}
	</aside>

	{#if form?.sent}
		<div class="p5-card p5-card-red flex flex-col items-center gap-5 px-8 py-14 text-center">
			<Icon icon="lucide:check" class="h-14 w-14 text-p5-white" />
			<RansomText text={m.contact_sent()} size="md" seed={2} class="justify-center" />
			<p class="m-0 font-sans text-lg">{m.contact_thanks()}</p>
		</div>
	{:else}
		<form
			method="POST"
			class="p5-card flex flex-col gap-6 px-6 py-8 sm:px-9"
			use:enhance={() => {
				sending = true;
				return async ({ update }) => {
					await update();
					sending = false;
				};
			}}
		>
			<!-- honeypot: hidden from humans and assistive tech -->
			<div aria-hidden="true" class="absolute -left-[9999px] h-px w-px overflow-hidden">
				<label>
					{m.contact_honeypot()}
					<input type="text" name={data.honeypot} tabindex="-1" autocomplete="off" />
				</label>
			</div>

			<div>
				<label for="c-name" class="p5-label">{m.contact_name()}</label>
				<input
					id="c-name"
					name="name"
					required
					maxlength="100"
					autocomplete="name"
					class="p5-input"
					value={String(values.name ?? '')}
					aria-invalid={errors.name ? 'true' : undefined}
					aria-describedby={errors.name ? 'c-name-err' : undefined}
				/>
				{#if errors.name}<p id="c-name-err" class="p5-error">
						{errors.name}
					</p>{/if}
			</div>

			<div>
				<label for="c-email" class="p5-label">{m.contact_email()}</label>
				<input
					id="c-email"
					name="email"
					type="email"
					required
					maxlength="200"
					autocomplete="email"
					class="p5-input"
					value={String(values.email ?? '')}
					aria-invalid={errors.email ? 'true' : undefined}
					aria-describedby={errors.email ? 'c-email-err' : undefined}
				/>
				{#if errors.email}<p id="c-email-err" class="p5-error">
						{errors.email}
					</p>{/if}
			</div>

			<div>
				<label for="c-body" class="p5-label">{m.contact_message()}</label>
				<textarea
					id="c-body"
					name="body"
					required
					rows="6"
					maxlength="5000"
					class="p5-input resize-y"
					value={String(values.body ?? '')}
					aria-invalid={errors.body ? 'true' : undefined}
					aria-describedby={errors.body ? 'c-body-err' : undefined}></textarea>
				{#if errors.body}<p id="c-body-err" class="p5-error">
						{errors.body}
					</p>{/if}
			</div>

			{#if errors.form}
				<p role="alert" class="m-0 bg-p5-red px-4 py-2 font-sans font-bold text-p5-white">
					{errors.form}
				</p>
			{/if}

			<button type="submit" class="p5-btn self-start" disabled={sending}>
				<Icon icon="lucide:send" class="h-5 w-5" />
				{sending ? m.contact_sending() : m.contact_send()}
			</button>
		</form>
	{/if}
</div>
