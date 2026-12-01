<script module lang="ts">
	const PALETTES = [
		'bg-p5-white text-p5-black',
		'bg-p5-red text-p5-white',
		'bg-p5-black text-p5-white',
		'bg-p5-white text-p5-red',
		'bg-p5-red text-p5-black',
		'bg-p5-black text-p5-yellow'
	];
	const FONTS = ['font-title', 'font-main', 'font-pixeled', 'font-title', 'font-main'];
	const ROTATIONS = [-8, 5, -3, 9, -6, 4, -10, 7, -2, 6];

	const SIZES = {
		sm: ['text-2xl', 'text-3xl'],
		md: ['text-3xl sm:text-4xl', 'text-4xl sm:text-5xl'],
		lg: ['text-4xl sm:text-6xl', 'text-5xl sm:text-7xl'],
		xl: ['text-5xl sm:text-7xl', 'text-6xl sm:text-8xl']
	} as const;

	export type RansomSize = keyof typeof SIZES;

	/** Deterministic per-letter style so SSR and hydration always agree. */
	function letterStyle(index: number, seed: number, size: RansomSize) {
		const k = index + seed;
		return {
			colors: PALETTES[(k * 7) % PALETTES.length],
			font: FONTS[(k * 3) % FONTS.length],
			rot: ROTATIONS[(k * 5) % ROTATIONS.length],
			size: SIZES[size][k % 2]
		};
	}
</script>

<script lang="ts">
	interface Props {
		text: string;
		size?: RansomSize;
		/** Shifts the style pattern so two titles side by side look different. */
		seed?: number;
		/** Idle bobbing animation (pure CSS, works before hydration). */
		animated?: boolean;
		/** Exposes each letter element, e.g. for GSAP exit animations. */
		letterEls?: HTMLSpanElement[];
		class?: string;
	}

	let {
		text,
		size = 'md',
		seed = 0,
		animated = false,
		letterEls = $bindable([]),
		class: className = ''
	}: Props = $props();

	// Group letters by word so lines only break between words.
	const words = $derived.by(() => {
		let index = 0;
		return text
			.toUpperCase()
			.split(/\s+/)
			.filter(Boolean)
			.map((word) => [...word].map((char) => ({ char, index: index++ })));
	});
</script>

<span class="inline-flex flex-wrap items-end gap-x-4 gap-y-2 {className}" aria-label={text}>
	{#each words as word, w (w)}
		<span class="inline-flex items-end gap-0.5 sm:gap-1" aria-hidden="true">
			{#each word as { char, index } (index)}
				{@const s = letterStyle(index, seed, size)}
				<span
					bind:this={letterEls[index]}
					class="letter inline-block px-1.5 leading-none shadow-[3px_3px_0_var(--color-p5-black)] ring-2 ring-p5-black sm:px-2 {s.colors} {s.font} {s.size}"
					class:animated
					style="--rot:{s.rot}deg; animation-delay:{index * 90}ms"
				>
					{char}
				</span>
			{/each}
		</span>
	{/each}
</span>

<style>
	.letter {
		transform: rotate(var(--rot));
	}

	.animated {
		animation: bob 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) infinite alternate both;
	}

	@keyframes bob {
		from {
			transform: translateY(0) rotate(var(--rot));
		}
		to {
			transform: translateY(-10px) rotate(calc(var(--rot) * -0.6));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.animated {
			animation: none;
		}
	}
</style>
