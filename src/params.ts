import { defineParams } from '@sveltejs/kit/params';
import { isCollectionKey } from '#lib/content/fields.ts';

export const params = defineParams({
	collection: (param) => (isCollectionKey(param) ? param : undefined)
});
