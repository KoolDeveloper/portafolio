<script lang="ts">
	import { getLocale, locales, setLocale, type Locale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';

	const current = getLocale();

	// setLocale() stores the choice in the PARAGLIDE_LOCALE cookie and reloads the page,
	// so the explicit choice wins over the browser language from then on.
	function choose(locale: Locale) {
		if (locale !== current) void setLocale(locale);
	}
</script>

<div
	role="group"
	aria-label={m.lang_switch()}
	class="flex -skew-x-12 shadow-[4px_4px_0_var(--color-p5-red)]"
>
	{#each locales as locale (locale)}
		{@const active = locale === current}
		<button
			type="button"
			lang={locale}
			aria-pressed={active}
			onclick={() => choose(locale)}
			class="px-3 py-1 font-pixeled text-lg leading-none tracking-[0.2em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-p5-yellow {active
				? 'cursor-default bg-p5-red text-p5-white'
				: 'cursor-pointer bg-p5-black text-p5-white/60 hover:bg-p5-yellow hover:text-p5-black'}"
		>
			<span class="inline-block skew-x-12">{locale}</span>
		</button>
	{/each}
</div>
