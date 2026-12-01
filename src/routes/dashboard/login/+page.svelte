<script lang="ts">
	import Icon from '@iconify/svelte';
	import { enhance } from '$app/forms';
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let submitting = $state(false);
</script>

<svelte:head>
	<title>Acceso · Dashboard</title>
</svelte:head>

<div class="grid min-h-screen place-items-center px-5 py-10">
	<div class="flex w-full max-w-md flex-col items-center gap-8">
		<RansomText text="Hideout" size="lg" seed={3} class="justify-center" />

		<form
			method="POST"
			class="p5-card flex w-full flex-col gap-6 px-7 py-9"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					await update();
					submitting = false;
				};
			}}
		>
			{#if !data.configured}
				<p role="alert" class="m-0 bg-p5-yellow px-4 py-3 font-sans text-sm font-bold">
					Falta configurar <code>ADMIN_PASSWORD</code> y <code>SESSION_SECRET</code> (en
					<code>.dev.vars</code> local o con <code>wrangler secret put</code>).
				</p>
			{/if}

			<div>
				<label for="password" class="p5-label">Contraseña</label>
				<input
					id="password"
					name="password"
					type="password"
					required
					autocomplete="current-password"
					class="p5-input"
					aria-invalid={form?.error ? 'true' : undefined}
					aria-describedby={form?.error ? 'password-err' : undefined}
				/>
				{#if form?.error}
					<p id="password-err" role="alert" class="p5-error">
						{form.error}
					</p>
				{/if}
			</div>

			<button type="submit" class="p5-btn self-start" disabled={submitting}>
				<Icon icon="lucide:lock" class="h-5 w-5" />
				{submitting ? 'Entrando…' : 'Entrar'}
			</button>
		</form>
	</div>
</div>
