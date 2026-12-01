<script lang="ts">
	import Icon from '@iconify/svelte';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import Flash from '#lib/components/dashboard/Flash.svelte';
	import { COLLECTIONS, type FieldValues } from '#lib/content/fields.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const config = $derived(COLLECTIONS[data.collection]);

	const flash = $derived.by(() => {
		if (form?.deleted) return 'Eliminado.';
		const ok = page.url.searchParams.get('ok');
		if (ok === 'created') return 'Creado correctamente.';
		if (ok === 'updated') return 'Cambios guardados.';
		return null;
	});

	function titleOf(item: FieldValues) {
		return String(item[config.titleField] ?? '');
	}

	function editHref(id: string) {
		return resolve('/dashboard/[collection=collection]/[id]', { collection: data.collection, id });
	}
</script>

<div class="mb-10 flex flex-wrap items-end justify-between gap-6">
	<div class="flex flex-col gap-2">
		<span class="p5-tag self-start">
			<Icon icon={config.icon} class="h-3.5 w-3.5" />
			{config.tag}
		</span>
		<h1 class="m-0"><RansomText text={config.label} size="lg" seed={data.collection.length} /></h1>
	</div>
	<a href={editHref('new')} class="p5-btn">
		<Icon icon="lucide:plus" class="h-5 w-5" /> Nuevo {config.singular}
	</a>
</div>

{#if flash}
	<Flash message={flash} />
{/if}

{#if data.items.length === 0}
	<p class="font-sans opacity-70">Aún no hay elementos. Crea el primero.</p>
{:else}
	<ul class="flex flex-col gap-4">
		{#each data.items as item (item.id)}
			{@const id = String(item.id)}
			<li
				class="flex flex-wrap items-center gap-4 border-l-8 border-p5-red bg-p5-ink px-5 py-4 transition-transform hover:translate-x-1"
			>
				<div class="min-w-0 flex-1">
					<a href={editHref(id)} class="font-title text-2xl uppercase hover:text-p5-yellow">
						{titleOf(item)}
					</a>
					<p class="m-0 truncate font-sans text-sm opacity-70">{config.summary(item)}</p>
				</div>
				<span class="font-pixeled text-lg opacity-50" title="Orden">#{item.sortOrder}</span>
				<a href={editHref(id)} class="p5-btn p5-btn-ghost px-4! py-1.5! text-base!">
					<Icon icon="lucide:pencil" class="h-4 w-4" /> Editar
				</a>
				<form
					method="POST"
					action="?/delete"
					use:enhance={({ cancel }) => {
						if (!confirm(`¿Eliminar "${titleOf(item)}"? No se puede deshacer.`)) cancel();
					}}
				>
					<input type="hidden" name="id" value={id} />
					<button
						type="submit"
						class="grid h-10 w-10 cursor-pointer place-items-center bg-p5-black text-p5-white hover:bg-p5-red focus-visible:bg-p5-red focus-visible:outline-none"
						aria-label="Eliminar {titleOf(item)}"
					>
						<Icon icon="lucide:trash-2" class="h-5 w-5" />
					</button>
				</form>
			</li>
		{/each}
	</ul>
{/if}
