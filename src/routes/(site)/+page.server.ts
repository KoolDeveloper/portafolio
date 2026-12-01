import { listJobs, listProjects, listSkills } from '#lib/server/content.ts';
import { localizeProject } from '#lib/server/localize.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const [skills, jobs, projects] = await Promise.all([
		listSkills(locals.db),
		listJobs(locals.db),
		listProjects(locals.db)
	]);

	return {
		stats: { skills: skills.length, jobs: jobs.length, projects: projects.length },
		topSkills: skills.slice(0, 6),
		featured: projects
			.filter((p) => p.featured)
			.slice(0, 3)
			.map(localizeProject),
		icons: [
			'lucide:arrow-right',
			'lucide:target',
			'lucide:mail',
			'lucide:radio',
			'lucide:user-round',
			'lucide:external-link',
			...skills.slice(0, 6).map((s) => s.icon)
		].filter(Boolean)
	};
};
