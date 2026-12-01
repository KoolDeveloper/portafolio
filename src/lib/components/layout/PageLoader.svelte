<script module lang="ts">
	import { loadIcon } from '@iconify/svelte';

	const FONT_FAMILIES = ['Protest Revolution', 'Metal Mania', 'Rock Salt', 'Jersey 15'];

	/** Resolves once fonts, images (window load) and the given Iconify icons are ready. */
	async function waitForAppReady(icons: readonly string[]): Promise<void> {
		const windowLoaded =
			document.readyState === 'complete'
				? Promise.resolve()
				: new Promise<void>((r) => window.addEventListener('load', () => r(), { once: true }));

		await Promise.allSettled([
			windowLoaded,
			...FONT_FAMILIES.map((family) => document.fonts.load(`1em "${family}"`)),
			...[...new Set(icons)].map((icon) => loadIcon(icon))
		]);
		await document.fonts.ready;
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import gsap from 'gsap';
	import RansomText from '#lib/components/p5/RansomText.svelte';
	import { m } from '#lib/paraglide/messages.js';

	interface Props {
		icons?: readonly string[];
		/** Minimum time on screen (ms) so the intro never just flickers. */
		minDuration?: number;
		/** Safety net: leave anyway after this long (ms). */
		maxDuration?: number;
		onfinish?: () => void;
	}

	let { icons = [], minDuration = 900, maxDuration = 8000, onfinish }: Props = $props();

	let rootEl: HTMLDivElement;
	let slabTopEl: HTMLDivElement;
	let slabBottomEl: HTMLDivElement;
	let starEl: HTMLDivElement;
	let letterEls = $state<HTMLSpanElement[]>([]);
	let subtitleEl: HTMLParagraphElement;

	// Both polygons keep the same 4 points in the same order (no self-intersection),
	// so the diagonal edge sweeps cleanly across the screen from left to right.
	const CLIP_FULL = 'polygon(-25% 0%, 125% 0%, 125% 100%, 0% 100%)';
	const CLIP_GONE = 'polygon(100% 0%, 125% 0%, 125% 100%, 125% 100%)';

	function playExit(): Promise<void> {
		return new Promise((resolve) => {
			const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

			if (reduceMotion) {
				gsap.to(rootEl, { autoAlpha: 0, duration: 0.25, onComplete: resolve });
				return;
			}

			const letters = letterEls.filter(Boolean);
			// CSS animations override inline transforms, so stop the idle loops first.
			for (const el of [...letters, starEl, slabTopEl, slabBottomEl]) el.style.animation = 'none';

			gsap
				.timeline({ onComplete: resolve })
				.to(letters, {
					y: -60,
					rotation: (i) => (i % 2 ? 25 : -25),
					autoAlpha: 0,
					duration: 0.3,
					stagger: 0.035,
					ease: 'back.in(2)'
				})
				.to(subtitleEl, { autoAlpha: 0, x: 40, duration: 0.2 }, '<')
				.to(starEl, { scale: 0, rotation: '+=220', duration: 0.35, ease: 'back.in(1.8)' }, '<0.1')
				.to(slabTopEl, { xPercent: 110, duration: 0.45, ease: 'power3.in' }, '<')
				.to(slabBottomEl, { xPercent: -110, duration: 0.45, ease: 'power3.in' }, '<')
				.fromTo(
					rootEl,
					{ clipPath: CLIP_FULL },
					{ clipPath: CLIP_GONE, duration: 0.55, ease: 'power4.inOut' },
					'-=0.2'
				);
		});
	}

	onMount(() => {
		let cancelled = false;
		const minWait = new Promise((r) => setTimeout(r, minDuration));
		const maxWait = new Promise((r) => setTimeout(r, maxDuration));

		void (async () => {
			await Promise.race([Promise.all([waitForAppReady(icons), minWait]), maxWait]);
			if (cancelled) return;
			await playExit();
			if (!cancelled) onfinish?.();
		})();

		return () => {
			cancelled = true;
			gsap.killTweensOf([rootEl, slabTopEl, slabBottomEl, starEl, subtitleEl, ...letterEls]);
		};
	});
</script>

<svelte:head>
	<!-- Without JS the loader could never leave, so hide it outright. -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- static string -->
	{@html '<noscript><style>#page-loader{display:none!important}</style></noscript>'}
</svelte:head>

<!-- Critical cover styles are inline so it hides the page even before the CSS bundle lands. -->
<div
	id="page-loader"
	bind:this={rootEl}
	role="status"
	aria-live="polite"
	aria-label={m.loader_title()}
	style="position:fixed;inset:0;z-index:100;background:#09090b;overflow:hidden"
	class="flex items-center justify-center select-none"
>
	<!-- halftone dots -->
	<div aria-hidden="true" class="halftone pointer-events-none absolute inset-0 opacity-25"></div>

	<!-- diagonal slabs: wide enough to never show their ends while drifting/rotated -->
	<div
		bind:this={slabTopEl}
		aria-hidden="true"
		class="slab slab-drift pointer-events-none absolute top-[14%] -right-[40%] -left-[40%] h-[20vh] -rotate-[8deg] bg-p5-red shadow-[0_12px_0_var(--color-p5-yellow)]"
	></div>
	<div
		bind:this={slabBottomEl}
		aria-hidden="true"
		class="slab slab-drift-rev pointer-events-none absolute -right-[40%] bottom-[12%] -left-[40%] h-[9vh] rotate-[5deg] bg-p5-white"
	></div>

	<div class="relative flex flex-col items-center gap-8">
		<!-- spinning jagged star -->
		<div bind:this={starEl} aria-hidden="true" class="star-spin h-24 w-24 sm:h-32 sm:w-32">
			<svg viewBox="0 0 100 100" class="h-full w-full drop-shadow-[6px_6px_0_#09090b]">
				<polygon
					points="50,2 60,32 96,20 70,46 98,64 62,64 66,98 48,72 24,96 30,62 2,58 30,42 8,14 40,28"
					fill="#d90429"
					stroke="#ffffff"
					stroke-width="4"
					stroke-linejoin="miter"
				/>
				<polygon points="50,30 56,46 72,50 56,56 50,72 44,56 28,50 44,46" fill="#09090b" />
			</svg>
		</div>

		<RansomText
			text={m.loader_title()}
			size="xl"
			animated
			bind:letterEls
			class="justify-center px-4"
		/>

		<p
			bind:this={subtitleEl}
			class="-rotate-2 bg-p5-black px-4 py-1 font-pixeled text-xl tracking-[0.3em] text-p5-yellow ring-2 ring-p5-red sm:text-2xl"
		>
			{m.loader_subtitle()}<span class="dots"></span>
		</p>
	</div>
</div>

<style>
	.halftone {
		background-image: radial-gradient(#d90429 1.4px, transparent 1.8px);
		background-size: 14px 14px;
	}

	.star-spin {
		animation: spin 2.4s steps(12) infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.slab-drift {
		animation: drift 3s ease-in-out infinite alternate;
	}
	.slab-drift-rev {
		animation: drift 3.6s ease-in-out infinite alternate-reverse;
	}

	@keyframes drift {
		from {
			transform: translateX(-3%);
		}
		to {
			transform: translateX(3%);
		}
	}

	.dots::after {
		content: '';
		animation: dots 1.2s steps(4) infinite;
	}

	@keyframes dots {
		0% {
			content: '';
		}
		25% {
			content: '.';
		}
		50% {
			content: '..';
		}
		75% {
			content: '...';
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.star-spin,
		.slab-drift,
		.slab-drift-rev,
		.dots::after {
			animation: none;
		}
	}
</style>
