import { listJobs } from '#lib/server/content.ts';
import { localizeJob } from '#lib/server/localize.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	return {
		jobs: (await listJobs(locals.db)).map(localizeJob),
		icons: ['lucide:swords', 'lucide:ghost', 'lucide:map-pin', 'lucide:star']
	};
};
