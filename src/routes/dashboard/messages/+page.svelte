<script lang="ts">
	import Icon from '@iconify/svelte';
	import { enhance } from '$app/forms';
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const dateFmt = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });
</script>

<div class="mb-10 flex flex-col gap-2">
	<span class="p5-tag self-start">Buzón</span>
	<h1 class="m-0"><RansomText text="Mensajes" size="lg" seed={2} /></h1>
</div>

{#if data.messages.length === 0}
	<p class="font-sans opacity-70">No hay mensajes todavía.</p>
{:else}
	<ul class="flex flex-col gap-8">
		{#each data.messages as msg (msg.id)}
			<li class="p5-card {msg.read ? '' : 'p5-card-light'} flex flex-col gap-3 px-6 py-6">
				<div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-sans">
					{#if !msg.read}
						<span class="p5-tag">Nuevo</span>
					{/if}
					<span class="text-lg font-black">{msg.name}</span>
					<a href="mailto:{msg.email}" class="font-bold text-p5-red hover:underline">{msg.email}</a>
					<time class="ml-auto text-xs font-bold opacity-60" datetime={msg.createdAt.toISOString()}>
						{dateFmt.format(msg.createdAt)}
					</time>
				</div>

				<p class="selectable p5-prose m-0">{msg.body}</p>

				<div class="flex flex-wrap gap-3 pt-2">
					<a
						href="mailto:{msg.email}?subject={encodeURIComponent('Re: tu mensaje')}"
						class="p5-btn"
					>
						<Icon icon="lucide:mail" class="h-5 w-5" /> Responder
					</a>
					<form method="POST" action={msg.read ? '?/markUnread' : '?/markRead'} use:enhance>
						<input type="hidden" name="id" value={msg.id} />
						<button type="submit" class="p5-btn p5-btn-dark">
							<Icon icon="lucide:check" class="h-5 w-5" />
							{msg.read ? 'Marcar no leído' : 'Marcar leído'}
						</button>
					</form>
					<form
						method="POST"
						action="?/delete"
						use:enhance={({ cancel }) => {
							if (!confirm(`¿Eliminar el mensaje de ${msg.name}?`)) cancel();
						}}
					>
						<input type="hidden" name="id" value={msg.id} />
						<button type="submit" class="p5-btn p5-btn-ghost">
							<Icon icon="lucide:trash-2" class="h-5 w-5" /> Eliminar
						</button>
					</form>
				</div>
			</li>
		{/each}
	</ul>
{/if}
