<script lang="ts">
	import Icon from '@iconify/svelte';
	import { resolve } from '$app/paths';
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import FieldsForm from '#lib/components/dashboard/FieldsForm.svelte';
	import { COLLECTIONS, type FieldValues } from '#lib/content/fields.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const config = $derived(COLLECTIONS[data.collection]);
	const values = $derived<FieldValues>(form?.values ?? data.values);
	const errors = $derived<Record<string, string>>(form?.errors ?? {});
	const listHref = $derived(
		resolve('/dashboard/[collection=collection]', { collection: data.collection })
	);
</script>

<a
	href={listHref}
	class="mb-6 inline-flex items-center gap-2 font-sans text-sm font-black tracking-widest text-p5-yellow uppercase hover:underline"
>
	<Icon icon="lucide:arrow-left" class="h-4 w-4" />
	{config.label}
</a>

<div class="mb-10 flex flex-col gap-2">
	<span class="p5-tag self-start">
		<Icon icon={config.icon} class="h-3.5 w-3.5" />
		{data.isNew ? `Nuevo ${config.singular}` : `Editar ${config.singular}`}
	</span>
	<h1 class="m-0">
		<RansomText
			text={data.isNew ? 'Nuevo' : String(data.values[config.titleField] ?? 'Editar')}
			size="md"
			seed={3}
		/>
	</h1>
</div>

<FieldsForm
	fields={config.fields}
	{values}
	{errors}
	submitLabel={data.isNew ? 'Crear' : 'Guardar cambios'}
>
	{#snippet actions()}
		{#if !data.isNew}
			<button
				type="submit"
				formaction="?/delete"
				class="p5-btn p5-btn-ghost"
				onclick={(e) => {
					if (!confirm('¿Eliminar este elemento? No se puede deshacer.')) e.preventDefault();
				}}
			>
				<Icon icon="lucide:trash-2" class="h-5 w-5" /> Eliminar
			</button>
		{/if}
		<a href={listHref} class="font-sans text-sm font-bold underline">Cancelar</a>
	{/snippet}
</FieldsForm>
