import { error, fail } from '@sveltejs/kit';
import { isCollectionKey } from '#lib/content/fields.ts';
import { deleteCollectionItem, formString, listCollection } from '#lib/server/content.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!isCollectionKey(params.collection)) error(404);
	return {
		collection: params.collection,
		items: locals.db ? await listCollection(locals.db, params.collection) : []
	};
};

export const actions: Actions = {
	delete: async ({ params, request, locals }) => {
		if (!isCollectionKey(params.collection)) error(404);
		if (!locals.db) error(503, 'Base de datos no disponible.');

		const id = formString(await request.formData(), 'id');
		if (!id) return fail(400);

		await deleteCollectionItem(locals.db, params.collection, id);
		return { deleted: true };
	}
};
