import { countUnread } from '#lib/server/content.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	return {
		dbReady: locals.db !== null,
		unread: locals.isAdmin ? await countUnread(locals.db) : 0,
		icons: [
			'lucide:layout-dashboard',
			'lucide:user-round',
			'lucide:sparkles',
			'lucide:swords',
			'lucide:target',
			'lucide:inbox',
			'lucide:external-link',
			'lucide:log-out',
			'lucide:save',
			'lucide:plus',
			'lucide:pencil',
			'lucide:trash-2',
			'lucide:check',
			'lucide:arrow-left',
			'lucide:lock',
			'lucide:triangle-alert'
		]
	};
};
