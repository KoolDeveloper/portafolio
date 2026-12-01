import { listJobs, listMessages, listProjects, listSkills } from '#lib/server/content.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const db = locals.db;
	const [skills, jobs, projects, messages] = await Promise.all([
		listSkills(db),
		listJobs(db),
		listProjects(db),
		db ? listMessages(db).limit(5) : Promise.resolve([])
	]);

	return {
		counts: { skills: skills.length, jobs: jobs.length, projects: projects.length },
		recentMessages: messages
	};
};
