<script lang="ts">
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import FieldsForm from '#lib/components/dashboard/FieldsForm.svelte';
	import Flash from '#lib/components/dashboard/Flash.svelte';
	import { PROFILE_FIELDS, type FieldValues } from '#lib/content/fields.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const values = $derived<FieldValues>(form?.values ?? data.profile);
	const errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<div class="mb-10 flex flex-col gap-2">
	<span class="p5-tag self-start">Identidad</span>
	<h1 class="m-0"><RansomText text="Perfil" size="lg" seed={4} /></h1>
</div>

{#if form?.saved}
	<Flash message="Perfil actualizado." />
{/if}

<FieldsForm fields={PROFILE_FIELDS} {values} {errors} />
