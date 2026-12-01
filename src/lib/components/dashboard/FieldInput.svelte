<script lang="ts">
	import Icon from '@iconify/svelte';
	import type { FieldDef, FieldValue } from '#lib/content/fields.ts';

	interface Props {
		field: FieldDef;
		value: FieldValue | undefined;
		error?: string;
	}

	let { field, value, error }: Props = $props();

	const id = $derived(`f-${field.name}`);
	const describedBy = $derived(
		[error ? `${id}-err` : '', field.help ? `${id}-help` : ''].filter(Boolean).join(' ') ||
			undefined
	);

	// Live preview for icon fields: what the user typed, else the server value.
	let typedIcon = $state<string | null>(null);
	const iconValue = $derived(typedIcon ?? String(value ?? ''));
</script>

<div class={field.wide ? 'sm:col-span-2' : ''}>
	{#if field.type === 'checkbox'}
		<label for={id} class="flex cursor-pointer items-center gap-3 font-sans font-bold">
			<input
				{id}
				name={field.name}
				type="checkbox"
				checked={Boolean(value)}
				class="peer sr-only"
				aria-describedby={describedBy}
			/>
			<span
				aria-hidden="true"
				class="grid h-7 w-7 place-items-center border-2 border-p5-white/40 bg-p5-black shadow-[3px_3px_0_var(--color-p5-red)] peer-checked:border-p5-red peer-checked:bg-p5-red peer-focus-visible:ring-3 peer-focus-visible:ring-p5-yellow [&>*]:opacity-0 peer-checked:[&>*]:opacity-100"
			>
				<Icon icon="lucide:check" class="h-5 w-5 text-p5-white" />
			</span>
			{field.label}
		</label>
	{:else}
		<label for={id} class="p5-label">
			{field.label}{field.required ? ' *' : ''}
		</label>

		{#if field.type === 'textarea'}
			<textarea
				{id}
				name={field.name}
				rows="5"
				required={field.required}
				maxlength={field.max}
				placeholder={field.placeholder}
				class="p5-input resize-y"
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={describedBy}
				value={String(value ?? '')}></textarea>
		{:else if field.type === 'select'}
			<select
				{id}
				name={field.name}
				required={field.required}
				class="p5-input"
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={describedBy}
				value={String(value ?? '')}
			>
				{#each field.options ?? [] as option (option.value)}
					<option value={option.value}>{option.label}</option>
				{/each}
			</select>
		{:else if field.type === 'icon'}
			<div class="flex items-center gap-3">
				<span
					class="grid h-12 w-12 shrink-0 place-items-center border-2 border-p5-white/25 bg-p5-black text-p5-white"
					aria-hidden="true"
				>
					{#if iconValue.includes(':')}
						<Icon icon={iconValue} class="h-7 w-7" />
					{/if}
				</span>
				<input
					{id}
					name={field.name}
					type="text"
					required={field.required}
					maxlength={field.max}
					placeholder={field.placeholder}
					class="p5-input"
					aria-invalid={error ? 'true' : undefined}
					aria-describedby={describedBy}
					value={String(value ?? '')}
					oninput={(e) => (typedIcon = e.currentTarget.value.trim())}
				/>
			</div>
		{:else}
			<input
				{id}
				name={field.name}
				type={field.type === 'number' ? 'number' : field.type}
				required={field.required}
				maxlength={field.type === 'number' ? undefined : field.max}
				min={field.type === 'number' ? field.min : undefined}
				max={field.type === 'number' ? field.max : undefined}
				placeholder={field.placeholder ?? (field.type === 'month' ? 'AAAA-MM' : undefined)}
				class="p5-input"
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={describedBy}
				value={String(value ?? '')}
			/>
		{/if}
	{/if}

	{#if field.help}
		<p id="{id}-help" class="mt-2 mb-0 font-sans text-xs font-semibold opacity-70">{field.help}</p>
	{/if}
	{#if error}
		<p id="{id}-err" class="p5-error">{error}</p>
	{/if}
</div>
