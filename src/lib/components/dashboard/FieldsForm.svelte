<script lang="ts">
	import type { Snippet } from 'svelte';
	import Icon from '@iconify/svelte';
	import { enhance } from '$app/forms';
	import FieldInput from './FieldInput.svelte';
	import type { FieldDef, FieldValues } from '#lib/content/fields.ts';

	interface Props {
		fields: readonly FieldDef[];
		values: FieldValues;
		errors?: Record<string, string>;
		action?: string;
		submitLabel?: string;
		/** Extra buttons next to submit. */
		actions?: Snippet;
	}

	let {
		fields,
		values,
		errors = {},
		action = '?/save',
		submitLabel = 'Guardar',
		actions
	}: Props = $props();

	let saving = $state(false);
</script>

<form
	method="POST"
	{action}
	novalidate
	class="p5-card flex flex-col gap-7 px-6 py-8 sm:px-9"
	use:enhance={() => {
		saving = true;
		return async ({ update }) => {
			await update({ reset: false });
			saving = false;
		};
	}}
>
	<div class="grid gap-x-8 gap-y-6 sm:grid-cols-2">
		{#each fields as field (field.name)}
			<FieldInput {field} value={values[field.name]} error={errors[field.name]} />
		{/each}
	</div>

	{#if errors.form}
		<p role="alert" class="m-0 bg-p5-red px-4 py-2 font-sans font-bold text-p5-white">
			{errors.form}
		</p>
	{/if}

	<div class="flex flex-wrap items-center gap-4">
		<button type="submit" class="p5-btn" disabled={saving}>
			<Icon icon="lucide:save" class="h-5 w-5" />
			{saving ? 'Guardando…' : submitLabel}
		</button>
		{@render actions?.()}
	</div>
</form>
