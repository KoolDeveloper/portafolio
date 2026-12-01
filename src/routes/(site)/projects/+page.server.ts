import { listProjects } from '#lib/server/content.ts';
import { localizeProject } from '#lib/server/localize.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	return {
		projects: (await listProjects(locals.db)).map(localizeProject),
		icons: ['lucide:target', 'lucide:ghost', 'mdi:github', 'lucide:external-link', 'lucide:star']
	};
};
