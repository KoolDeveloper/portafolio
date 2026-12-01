<script lang="ts">
	import Icon from '@iconify/svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const isLogin = $derived(page.route.id === '/dashboard/login');

	const nav = $derived([
		{ href: resolve('/dashboard'), label: 'Resumen', icon: 'lucide:layout-dashboard', exact: true },
		{ href: resolve('/dashboard/profile'), label: 'Perfil', icon: 'lucide:user-round' },
		{
			href: resolve('/dashboard/[collection=collection]', { collection: 'skills' }),
			label: 'Skills',
			icon: 'lucide:sparkles'
		},
		{
			href: resolve('/dashboard/[collection=collection]', { collection: 'jobs' }),
			label: 'Jobs',
			icon: 'lucide:swords'
		},
		{
			href: resolve('/dashboard/[collection=collection]', { collection: 'projects' }),
			label: 'Proyectos',
			icon: 'lucide:target'
		},
		{
			href: resolve('/dashboard/messages'),
			label: 'Mensajes',
			icon: 'lucide:inbox',
			badge: data.unread
		}
	]);

	function isActive(href: string, exact = false) {
		const path = page.url.pathname;
		return exact ? path === href : path === href || path.startsWith(`${href}/`);
	}
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
	<title>Dashboard</title>
</svelte:head>

{#if isLogin}
	{@render children()}
{:else}
	<div class="flex min-h-screen flex-col md:flex-row">
		<aside
			class="sticky top-0 z-30 flex shrink-0 flex-col gap-4 bg-p5-black px-4 py-4 shadow-[6px_0_0_var(--color-p5-red)] md:h-screen md:w-64 md:py-8"
		>
			<a
				href={resolve('/dashboard')}
				class="-rotate-3 self-start bg-p5-red px-3 py-1 font-title text-2xl text-p5-white uppercase shadow-[4px_4px_0_var(--color-p5-white)]"
			>
				Hideout
			</a>

			<nav aria-label="Dashboard" class="-mx-4 overflow-x-auto px-4 md:mx-0 md:mt-6 md:px-0">
				<ul class="flex gap-2 md:flex-col md:gap-1.5">
					{#each nav as item (item.href)}
						{@const active = isActive(item.href, item.exact)}
						<li>
							<a
								href={item.href}
								aria-current={active ? 'page' : undefined}
								class="flex items-center gap-3 px-3 py-2 font-title text-xl whitespace-nowrap uppercase transition-transform [clip-path:polygon(0_0,100%_0,96%_100%,0_100%)] hover:translate-x-1 {active
									? 'bg-p5-red text-p5-white'
									: 'text-p5-white/80 hover:bg-p5-white hover:text-p5-black'}"
							>
								<Icon icon={item.icon} class="h-5 w-5" />
								{item.label}
								{#if item.badge}
									<span
										class="ml-auto bg-p5-yellow px-1.5 font-pixeled text-base leading-tight text-p5-black"
										aria-label="{item.badge} sin leer"
									>
										{item.badge}
									</span>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			</nav>

			<div class="mt-auto hidden flex-col gap-2 md:flex">
				<a
					href={resolve('/(site)')}
					target="_blank"
					class="inline-flex items-center gap-2 font-sans text-sm font-bold text-p5-yellow hover:underline"
				>
					<Icon icon="lucide:external-link" class="h-4 w-4" /> Ver sitio
				</a>
				<form method="POST" action={resolve('/dashboard/logout')}>
					<button
						type="submit"
						class="inline-flex cursor-pointer items-center gap-2 font-sans text-sm font-bold text-p5-white/70 hover:text-p5-red"
					>
						<Icon icon="lucide:log-out" class="h-4 w-4" /> Cerrar sesión
					</button>
				</form>
			</div>
		</aside>

		<main class="relative flex-1 px-5 py-8 sm:px-10 md:py-12">
			{#if !data.dbReady}
				<p
					role="alert"
					class="mb-8 flex items-center gap-3 bg-p5-yellow px-4 py-3 font-sans font-bold text-p5-black"
				>
					<Icon icon="lucide:triangle-alert" class="h-5 w-5 shrink-0" />
					La base de datos D1 (binding DB) no está disponible. Revisa wrangler.jsonc.
				</p>
			{/if}

			{@render children()}

			<form method="POST" action={resolve('/dashboard/logout')} class="mt-12 md:hidden">
				<button type="submit" class="p5-btn p5-btn-dark">
					<Icon icon="lucide:log-out" class="h-5 w-5" /> Cerrar sesión
				</button>
			</form>
		</main>
	</div>
{/if}
