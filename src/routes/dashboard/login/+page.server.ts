import { fail, redirect } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import { checkPassword, createSession, isAuthConfigured } from '#lib/server/auth.ts';
import { formString } from '#lib/server/content.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (locals.isAdmin) redirect(303, '/dashboard');
	return { configured: isAuthConfigured(env) };
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		if (!isAuthConfigured(env)) {
			return fail(503, {
				error: 'Configura ADMIN_PASSWORD y SESSION_SECRET (mín. 32 caracteres).'
			});
		}

		const data = await request.formData();
		const password = formString(data, 'password');

		if (!(await checkPassword(env, password))) {
			// Small delay to slow down brute-force attempts.
			await new Promise((r) => setTimeout(r, 600));
			return fail(401, { error: 'Contraseña incorrecta.' });
		}

		await createSession(env, cookies);
		redirect(303, '/dashboard');
	}
};
