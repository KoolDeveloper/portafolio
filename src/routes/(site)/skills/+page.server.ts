import { listSkills } from '#lib/server/content.ts';
import { SKILL_CATEGORIES } from '#lib/content/fields.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const skills = await listSkills(locals.db);

	// Keep the category order defined in SKILL_CATEGORIES.
	const groups = SKILL_CATEGORIES.map((category) => ({
		...category,
		skills: skills.filter((s) => s.category === category.value)
	})).filter((g) => g.skills.length > 0);

	return {
		groups,
		icons: ['lucide:sparkles', 'lucide:ghost', ...skills.map((s) => s.icon)].filter(Boolean)
	};
};
