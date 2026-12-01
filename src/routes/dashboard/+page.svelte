<script lang="ts">
	import Icon from '@iconify/svelte';
	import { resolve } from '$app/paths';
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import { COLLECTIONS, type CollectionKey } from '#lib/content/fields.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const cards = $derived(
		(Object.keys(COLLECTIONS) as CollectionKey[]).map((key) => ({
			key,
			...COLLECTIONS[key],
			count: data.counts[key],
			href: resolve('/dashboard/[collection=collection]', { collection: key })
		}))
	);

	const dateFmt = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });
</script>

<div class="mb-10 flex flex-col gap-2">
	<span class="p5-tag self-start">Centro de operaciones</span>
	<h1 class="m-0"><RansomText text="Resumen" size="lg" seed={1} /></h1>
</div>

<section class="grid gap-8 sm:grid-cols-3" aria-label="Contenido">
	{#each cards as card, i (card.key)}
		<a
			href={card.href}
			class="p5-card group flex flex-col gap-3 px-6 py-6 transition-transform hover:-translate-y-1 {i ===
			1
				? 'p5-card-light'
				: ''}"
		>
			<span class="flex items-center justify-between">
				<Icon icon={card.icon} class="h-7 w-7 text-p5-red" />
				<span class="font-pixeled text-6xl leading-none group-hover:text-p5-red">{card.count}</span>
			</span>
			<span class="font-title text-2xl uppercase">{card.label}</span>
			<span
				class="inline-flex items-center gap-1.5 font-sans text-xs font-black tracking-widest uppercase opacity-70"
			>
				<Icon icon="lucide:pencil" class="h-3.5 w-3.5" /> Gestionar
			</span>
		</a>
	{/each}
</section>

<section class="mt-16" aria-labelledby="inbox-title">
	<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
		<h2 id="inbox-title" class="m-0 text-4xl uppercase">
			Mensajes recientes
			{#if data.unread}
				<span class="ml-2 bg-p5-yellow px-2 align-middle font-pixeled text-2xl text-p5-black">
					{data.unread} nuevos
				</span>
			{/if}
		</h2>
		<a href={resolve('/dashboard/messages')} class="p5-btn p5-btn-dark">
			<Icon icon="lucide:inbox" class="h-5 w-5" /> Bandeja
		</a>
	</div>

	{#if data.recentMessages.length === 0}
		<p class="font-sans opacity-70">Todavía no hay mensajes del formulario de contacto.</p>
	{:else}
		<ul class="flex flex-col gap-3">
			{#each data.recentMessages as msg (msg.id)}
				<li
					class="flex flex-wrap items-center gap-x-4 gap-y-1 border-l-8 px-4 py-3 font-sans {msg.read
						? 'border-p5-white/20 bg-p5-ink'
						: 'border-p5-red bg-p5-white text-p5-black'}"
				>
					<span class="font-black">{msg.name}</span>
					<span class="truncate opacity-70">{msg.body.slice(0, 80)}</span>
					<time class="ml-auto text-xs font-bold opacity-60" datetime={msg.createdAt.toISOString()}>
						{dateFmt.format(msg.createdAt)}
					</time>
				</li>
			{/each}
		</ul>
	{/if}
</section>
