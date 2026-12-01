import { error, fail, redirect } from '@sveltejs/kit';
import { COLLECTIONS, emptyValues, isCollectionKey } from '#lib/content/fields.ts';
import {
	deleteCollectionItem,
	getCollectionItem,
	parseFields,
	saveCollectionItem
} from '#lib/server/content.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const { collection, id } = params;
	if (!isCollectionKey(collection)) error(404);

	if (id === 'new') {
		return { collection, isNew: true, values: emptyValues(COLLECTIONS[collection].fields) };
	}

	if (!locals.db) error(503, 'Base de datos no disponible.');
	const item = await getCollectionItem(locals.db, collection, id);
	if (!item) error(404, 'No encontrado.');

	return { collection, isNew: false, values: item };
};

export const actions: Actions = {
	save: async ({ params, request, locals }) => {
		const { collection, id } = params;
		if (!isCollectionKey(collection)) error(404);

		const { values, errors } = parseFields(
			COLLECTIONS[collection].fields,
			await request.formData()
		);
		if (Object.keys(errors).length > 0) return fail(400, { values, errors });
		if (!locals.db) return fail(503, { values, errors: { form: 'Base de datos no disponible.' } });

		const isNew = id === 'new';
		try {
			await saveCollectionItem(locals.db, collection, isNew ? null : id, values);
		} catch (err) {
			console.error(`[dashboard] save ${collection} failed:`, err);
			return fail(500, { values, errors: { form: 'No se pudo guardar.' } });
		}

		redirect(303, `/dashboard/${collection}?ok=${isNew ? 'created' : 'updated'}`);
	},

	delete: async ({ params, locals }) => {
		const { collection, id } = params;
		if (!isCollectionKey(collection) || id === 'new') error(404);
		if (!locals.db) error(503, 'Base de datos no disponible.');

		await deleteCollectionItem(locals.db, collection, id);
		redirect(303, `/dashboard/${collection}`);
	}
};
