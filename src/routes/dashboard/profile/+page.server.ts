import { fail } from '@sveltejs/kit';
import { PROFILE_FIELDS } from '#lib/content/fields.ts';
import { getProfile, parseFields, saveProfile } from '#lib/server/content.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	return { profile: await getProfile(locals.db) };
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const { values, errors } = parseFields(PROFILE_FIELDS, await request.formData());
		if (Object.keys(errors).length > 0) return fail(400, { values, errors });
		if (!locals.db) return fail(503, { values, errors: { form: 'Base de datos no disponible.' } });

		try {
			await saveProfile(locals.db, values);
		} catch (err) {
			console.error('[dashboard] saveProfile failed:', err);
			return fail(500, { values, errors: { form: 'No se pudo guardar.' } });
		}

		return { saved: true };
	}
};
