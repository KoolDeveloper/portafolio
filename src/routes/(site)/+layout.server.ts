import { getProfile } from '#lib/server/content.ts';
import { localizeProfile } from '#lib/server/localize.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	return { profile: localizeProfile(await getProfile(locals.db)) };
};
