<script lang="ts">
	import { onMount, tick } from 'svelte';
	import gsap from 'gsap';
	import Icon from '@iconify/svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { locales } from '#lib/paraglide/runtime.js';
	import logo from '#lib/assets/logo.svg';

	type AppRoute = '/' | '/skills' | '/jobs';

	interface NavItem {
		label: string;
		path: AppRoute;
		tag: string;
		icon: string;
	}

	const items: readonly NavItem[] = [
		{
			label: 'Inicio',
			path: '/',
			tag: 'HOME BASE',
			icon: 'lucide:flame'
		},
		{
			label: 'Skills',
			path: '/skills',
			tag: 'ABILITIES',
			icon: 'lucide:sparkles'
		},
		{
			label: 'Jobs',
			path: '/jobs',
			tag: 'ARCHETYPES',
			icon: 'lucide:swords'
		}
	];

	function stripLocale(pathname: string): string {
		const segments = pathname.split('/').filter(Boolean);
		if (segments.length > 0 && (locales as readonly string[]).includes(segments[0])) {
			const rest = segments.slice(1).join('/');
			return rest ? `/${rest}` : '/';
		}
		return pathname || '/';
	}

	const normalizedPath = $derived(stripLocale(page.url.pathname));

	const routeActiveIndex = $derived.by(() => {
		if (normalizedPath === '/') return 0;
		const idx = items.findIndex(
			(item) => item.path !== '/' && normalizedPath.startsWith(item.path)
		);
		return idx >= 0 ? idx : 0;
	});

	let manualIndex = $state<number | null>(null);
	const activeIndex = $derived(manualIndex ?? routeActiveIndex);

	let isOpen = $state(false);

	let dockEl: HTMLDivElement;
	let panelEl: HTMLElement;
	let toggleBtnEl: HTMLButtonElement;
	let itemEls: (HTMLElement | null)[] = [];

	let isDragging = false;
	let pointerStartY = 0;
	let lastY = 0;
	let dragAccum = 0;
	let isDragGesture = false;

	function getClosedOffset(): number {
		return panelEl ? panelEl.offsetWidth : 260;
	}

	function animateStack(index: number) {
		itemEls.forEach((el, i) => {
			if (!el) return;
			const offset = i - index;
			const isCurrent = i === index;

			gsap.to(el, {
				x: offset * -16,
				y: offset * 7,
				rotation: -14 + offset * 2.5,
				scale: isCurrent ? 1.12 : 0.92,
				opacity: isCurrent ? 1 : 0.65,
				duration: 0.35,
				ease: 'back.out(1.6)',
				overwrite: 'auto'
			});
		});
	}

	function animateDock(open: boolean, immediate = false) {
		if (!dockEl) return;
		const targetX = open ? 0 : getClosedOffset();

		if (immediate) {
			gsap.set(dockEl, { x: targetX });
			return;
		}

		gsap.to(dockEl, {
			x: targetX,
			duration: open ? 0.42 : 0.32,
			ease: open ? 'back.out(1.3)' : 'power3.inOut',
			overwrite: 'auto'
		});
	}

	async function toggleDrawer(force?: boolean, restoreFocus = true) {
		const next = typeof force === 'boolean' ? force : !isOpen;
		isOpen = next;
		animateDock(isOpen);

		if (isOpen) {
			manualIndex = null;
			animateStack(routeActiveIndex);
			await tick();
			panelEl?.focus();
		} else if (restoreFocus) {
			await tick();
			toggleBtnEl?.focus();
		}
	}

	function selectIndex(next: number) {
		const len = items.length;
		manualIndex = (((next % len) + len) % len);
	}

	function navigateToItem(item: NavItem) {
		manualIndex = null;
		void toggleDrawer(false, false);

		switch (item.path) {
			case '/':
				void goto(resolve('/'));
				break;
			case '/skills':
				void goto(resolve('/skills'));
				break;
			case '/jobs':
				void goto(resolve('/jobs'));
				break;
		}
	}

	onMount(() => {
		const ctx = gsap.context(() => {
			animateDock(false, true);
			animateStack(activeIndex);
		}, dockEl);

		const handleResize = () => {
			if (!isOpen) animateDock(false, true);
		};
		window.addEventListener('resize', handleResize);

		return () => {
			window.removeEventListener('resize', handleResize);
			ctx.revert();
		};
	});

	$effect(() => {
		void routeActiveIndex;
		manualIndex = null;
	});

	$effect(() => {
		animateStack(activeIndex);
	});

	function handlePointerDown(e: PointerEvent) {
		if (!isOpen) return;
		if ((e.target as HTMLElement | null)?.closest('a')) return;
		isDragging = true;
		isDragGesture = false;
		dragAccum = 0;
		pointerStartY = e.clientY;
		lastY = e.clientY;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function handlePointerMove(e: PointerEvent) {
		if (!isDragging) return;
		if (Math.abs(e.clientY - pointerStartY) > 10) {
			isDragGesture = true;
		}
		const deltaY = e.clientY - lastY;
		lastY = e.clientY;
		dragAccum += deltaY;

		const threshold = 36;
		if (dragAccum > threshold) {
			selectIndex(activeIndex + 1);
			dragAccum = 0;
		} else if (dragAccum < -threshold) {
			selectIndex(activeIndex - 1);
			dragAccum = 0;
		}
	}

	function handlePointerUp() {
		isDragging = false;
		dragAccum = 0;
		setTimeout(() => {
			isDragGesture = false;
		}, 50);
	}

	function handleLinkClick(e: MouseEvent, index: number) {
		if (isDragGesture) {
			e.preventDefault();
			return;
		}
		manualIndex = index;
		void toggleDrawer(false, false);
	}

	function handleWindowKeyDown(e: KeyboardEvent) {
		const target = e.target as HTMLElement | null;
		const isTyping =
			target?.tagName === 'INPUT' ||
			target?.tagName === 'TEXTAREA' ||
			target?.tagName === 'SELECT' ||
			target?.isContentEditable;

		if (isTyping) return;

		if (e.code === 'Space' || e.key === ' ') {
			e.preventDefault();
			void toggleDrawer();
			return;
		}

		if (e.key === 'Escape' && isOpen) {
			e.preventDefault();
			void toggleDrawer(false);
			return;
		}

		if (!isOpen) return;

		if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
			e.preventDefault();
			selectIndex(activeIndex + 1);
		} else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
			e.preventDefault();
			selectIndex(activeIndex - 1);
		} else if (e.key === 'Enter') {
			e.preventDefault();
			const targetItem = items[activeIndex];
			if (targetItem) {
				navigateToItem(targetItem);
			}
		}
	}

	const currentItem = $derived(items[routeActiveIndex] ?? items[0]);
</script>

{#snippet linkContent(item: NavItem, index: number)}
	{@const isSelected = index === activeIndex}
	{@const isCurrentRoute = index === routeActiveIndex}

	{#if isSelected}
		<span
			aria-hidden="true"
			style:clip-path="polygon(0% 18%, 100% 0%, 96% 85%, 4% 100%)"
			class="pointer-events-none absolute inset-0 -z-10 -rotate-2 bg-[#d90429] shadow-[5px_5px_0px_#09090b]"
		></span>
	{:else if isCurrentRoute}
		<span
			aria-hidden="true"
			style:clip-path="polygon(2% 20%, 100% 5%, 95% 85%, 0% 100%)"
			class="pointer-events-none absolute inset-0 -z-10 -rotate-1 bg-[#09090b] ring-2 ring-[#fde047]"
		></span>
	{/if}

	<span class="inline-flex items-center gap-2.5 drop-shadow-[2px_2px_0px_rgba(0,0,0,0.65)]">
		<Icon
			icon={item.icon}
			class="h-6 w-6 {isSelected || isCurrentRoute ? 'text-[#fde047]' : 'text-[#d90429]'}"
		/>
		<span>{item.label}</span>
	</span>

	<span
		class="-mt-0.5 font-sans text-[10px] font-extrabold tracking-[0.22em] {isSelected ||
		isCurrentRoute
			? 'text-[#fde047]'
			: 'text-[#d90429]'}"
	>
		{isCurrentRoute ? `● ${item.tag}` : item.tag}
	</span>
{/snippet}

<svelte:window onkeydown={handleWindowKeyDown} />

<header class="relative top-0 pt-2">
	<picture class="flex items-center justify-center">
		<a href={resolve('/')} aria-label="Inicio">
			<enhanced:img class="h-20 w-20" src={logo} alt="logo" />
		</a>
	</picture>

	<div
		bind:this={dockEl}
		class="fixed top-1/2 right-0 z-50 flex -translate-y-1/2 items-center will-change-transform"
	>
		<button
			bind:this={toggleBtnEl}
			type="button"
			aria-expanded={isOpen}
			aria-controls="lateral-p5-menu"
			aria-label={isOpen ? 'Cerrar menú lateral' : 'Abrir menú lateral'}
			onclick={() => {
				void toggleDrawer();
			}}
			style:clip-path="polygon(14% 0%, 100% 0%, 100% 100%, 0% 94%)"
			class="group relative z-20 flex shrink-0 flex-col items-center gap-1.5 bg-[#09090b] py-3.5 pr-2.5 pl-4 text-white shadow-[-5px_5px_0px_#d90429] transition-colors hover:bg-[#d90429] focus-visible:ring-2 focus-visible:ring-[#fde047]"
		>
			<Icon
				icon={isOpen ? 'lucide:chevrons-right' : 'lucide:chevrons-left'}
				class="h-5 w-5 text-[#fde047] transition-transform duration-200 {isOpen
					? 'group-hover:translate-x-0.5'
					: 'group-hover:-translate-x-0.5'}"
			/>

			<Icon
				icon={currentItem.icon}
				class="h-5 w-5 text-white transition-transform duration-200 group-hover:scale-110"
			/>

			<span
				class="mt-0.5 font-sans text-[9px] font-black tracking-[0.2em] text-[#fde047] uppercase [writing-mode:vertical-rl]"
			>
				{isOpen ? 'CLOSE' : 'SPACE'}
			</span>
		</button>

		<nav
			id="lateral-p5-menu"
			bind:this={panelEl}
			aria-label="Navegación lateral"
			onpointerdown={handlePointerDown}
			onpointermove={handlePointerMove}
			onpointerup={handlePointerUp}
			onpointercancel={handlePointerUp}
			class="relative z-10 shrink-0 cursor-grab touch-none bg-[#111111]/95 py-6 pr-6 pl-8 shadow-[-10px_10px_0px_#09090b] backdrop-blur-xs outline-none select-none active:cursor-grabbing"
		>
			<span
				aria-hidden="true"
				style:clip-path="polygon(18% 0%, 100% 0%, 82% 100%, 0% 100%)"
				class="pointer-events-none absolute inset-y-2 right-2 -z-10 w-28 -rotate-6 bg-[#d90429]/85"
			></span>

			<ul class="flex flex-col items-end gap-2">
				{#each items as item, i (item.path)}
					{@const isSelected = i === activeIndex}
					{@const isCurrentRoute = i === routeActiveIndex}
					<li bind:this={itemEls[i]} class="origin-right">
						{#if item.path === '/'}
							<a
								href={resolve('/')}
								draggable="false"
								aria-current={isCurrentRoute ? 'page' : undefined}
								onclick={(e) => handleLinkClick(e, i)}
								onmouseenter={() => {
									manualIndex = i;
								}}
								class="group relative inline-flex flex-col items-end px-3.5 py-1 font-serif text-3xl font-black tracking-tight uppercase transition-colors sm:text-4xl {isSelected
									? 'text-white'
									: isCurrentRoute
										? 'text-[#fde047]'
										: 'text-[#e5e5e5]'}"
							>
								{@render linkContent(item, i)}
							</a>
						{:else if item.path === '/skills'}
							<a
								href={resolve('/skills')}
								draggable="false"
								aria-current={isCurrentRoute ? 'page' : undefined}
								onclick={(e) => handleLinkClick(e, i)}
								onmouseenter={() => {
									manualIndex = i;
								}}
								class="group relative inline-flex flex-col items-end px-3.5 py-1 font-serif text-3xl font-black tracking-tight uppercase transition-colors sm:text-4xl {isSelected
									? 'text-white'
									: isCurrentRoute
										? 'text-[#fde047]'
										: 'text-[#e5e5e5]'}"
							>
								{@render linkContent(item, i)}
							</a>
						{:else}
							<a
								href={resolve('/jobs')}
								draggable="false"
								aria-current={isCurrentRoute ? 'page' : undefined}
								onclick={(e) => handleLinkClick(e, i)}
								onmouseenter={() => {
									manualIndex = i;
								}}
								class="group relative inline-flex flex-col items-end px-3.5 py-1 font-serif text-3xl font-black tracking-tight uppercase transition-colors sm:text-4xl {isSelected
									? 'text-white'
									: isCurrentRoute
										? 'text-[#fde047]'
										: 'text-[#e5e5e5]'}"
							>
								{@render linkContent(item, i)}
							</a>
						{/if}
					</li>
				{/each}
			</ul>
		</nav>
	</div>
</header>