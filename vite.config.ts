import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { enhancedImages } from '@sveltejs/enhanced-img';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		enhancedImages(),
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter()
		}),

		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			emitTsDeclarations: true,
			// 1. explicit choice from the language switch (cookie)
			// 2. browser language (Accept-Language / navigator.languages): Spanish → es
			// 3. anything else falls back to the base locale (en)
			strategy: ['cookie', 'preferredLanguage', 'baseLocale']
		})
	],
	ssr: {
		optimizeDeps: {
			// Kit only excludes itself from the client prebundle. If the SSR optimizer bundles it,
			// app code gets a second copy of Kit, so fail()/redirect() stop being recognized
			// and the request store is lost.
			exclude: ['@sveltejs/kit', '@sveltejs/kit/hooks', '@sveltejs/kit/params']
		}
	},
	server: {
		host: true,
		allowedHosts: ['.trycloudflare.com']
	}
});
