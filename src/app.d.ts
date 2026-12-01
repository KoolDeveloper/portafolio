// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Database } from '#lib/server/db/index.ts';

declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			/** Null when the D1 binding is not available (e.g. misconfigured environment). */
			db: Database | null;
			isAdmin: boolean;
		}
		interface PageData {
			/** Iconify icons the page renders, preloaded by the page loader on first visit. */
			icons?: string[];
		}
		// interface PageState {}
		// interface Platform {} — bindings come from `import { env } from 'cloudflare:workers'`
	}
}

export {};
