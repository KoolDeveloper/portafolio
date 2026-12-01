import { getLocale } from '#lib/paraglide/runtime.js';
import type { Job, Profile, Project } from '#lib/server/db/schema.ts';

/*
 * Content is written in Spanish (base columns) with optional English columns (`*En`).
 * The public site shows the English text when the visitor's locale is `en` and it was
 * filled in; otherwise it falls back to Spanish. Skills are the same in both languages.
 *
 * The `*En` columns are blanked in the result so they are not serialized to the browser.
 */

const pick = (es: string, en: string): string =>
	getLocale() === 'en' && en.trim() !== '' ? en : es;

export function localizeProfile(p: Profile): Profile {
	return {
		...p,
		title: pick(p.title, p.titleEn),
		tagline: pick(p.tagline, p.taglineEn),
		bio: pick(p.bio, p.bioEn),
		titleEn: '',
		taglineEn: '',
		bioEn: ''
	};
}

export function localizeJob(j: Job): Job {
	return {
		...j,
		role: pick(j.role, j.roleEn),
		description: pick(j.description, j.descriptionEn),
		highlights: pick(j.highlights, j.highlightsEn),
		roleEn: '',
		descriptionEn: '',
		highlightsEn: ''
	};
}

export function localizeProject(p: Project): Project {
	return {
		...p,
		title: pick(p.title, p.titleEn),
		summary: pick(p.summary, p.summaryEn),
		description: pick(p.description, p.descriptionEn),
		titleEn: '',
		summaryEn: '',
		descriptionEn: ''
	};
}
