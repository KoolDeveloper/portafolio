/** Public site navigation, shared by the Header and the page loader's icon preload. */

import { m } from '#lib/paraglide/messages.js';

export type AppRoute = '/' | '/skills' | '/jobs' | '/projects' | '/contact';

export interface NavItem {
	/** Called at render time so it follows the active locale. */
	label: () => string;
	path: AppRoute;
	tag: string;
	icon: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
	{
		label: m.nav_home,
		path: '/',
		tag: 'HOME BASE',
		icon: 'lucide:flame'
	},
	{
		label: m.nav_skills,
		path: '/skills',
		tag: 'ABILITIES',
		icon: 'lucide:sparkles'
	},
	{
		label: m.nav_jobs,
		path: '/jobs',
		tag: 'ARCHETYPES',
		icon: 'lucide:swords'
	},
	{
		label: m.nav_projects,
		path: '/projects',
		tag: 'MISSIONS',
		icon: 'lucide:target'
	},
	{
		label: m.nav_contact,
		path: '/contact',
		tag: 'CALLING',
		icon: 'lucide:mail'
	}
];

/** Every icon the Header can render. */
export const HEADER_ICONS: readonly string[] = [
	...NAV_ITEMS.map((item) => item.icon),
	'lucide:chevrons-right',
	'lucide:chevrons-left'
];

/** Every icon the Footer can render. */
export const FOOTER_ICONS: readonly string[] = [
	'mdi:github',
	'mdi:linkedin',
	'lucide:globe',
	'lucide:mail',
	'lucide:map-pin'
];
