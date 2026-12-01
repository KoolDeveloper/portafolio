import { m } from '#lib/paraglide/messages.js';

/**
 * Public-site label for a skill category. The dashboard keeps using the Spanish
 * labels from SKILL_CATEGORIES; this follows the visitor's locale.
 */
const CATEGORY_LABELS: Record<string, () => string> = {
	frontend: m.cat_frontend,
	backend: m.cat_backend,
	devops: m.cat_devops,
	data: m.cat_data,
	design: m.cat_design,
	tools: m.cat_tools,
	soft: m.cat_soft,
	other: m.cat_other
};

export function skillCategoryLabel(value: string): string {
	return CATEGORY_LABELS[value]?.() ?? value;
}
