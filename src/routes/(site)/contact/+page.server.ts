import { fail } from '@sveltejs/kit';
import { m } from '#lib/paraglide/messages.js';
import { createMessage, formString, parseFields } from '#lib/server/content.ts';
import type { FieldDef, FieldValues } from '#lib/content/fields.ts';
import type { Actions, PageServerLoad } from './$types';

const CONTACT_FIELDS: readonly FieldDef[] = [
	{ name: 'name', label: 'Name', type: 'text', required: true, max: 100 },
	{ name: 'email', label: 'Email', type: 'email', required: true, max: 200 },
	{ name: 'body', label: 'Message', type: 'textarea', required: true, max: 5000 }
];

/** Hidden field real users never fill in; bots usually do. */
const HONEYPOT = 'company_website';

/**
 * parseFields() reports errors in Spanish for the dashboard; re-word them in the visitor's
 * locale. Contact fields can only fail by being empty, too long, or (email) malformed.
 */
function localizeErrors(values: FieldValues, errors: Record<string, string>) {
	const localized: Record<string, string> = {};
	for (const field of CONTACT_FIELDS) {
		if (!errors[field.name]) continue;
		const value = String(values[field.name] ?? '').trim();
		if (!value) localized[field.name] = m.contact_err_required();
		else if (field.max && value.length > field.max)
			localized[field.name] = m.contact_err_max({ max: field.max });
		else if (field.type === 'email') localized[field.name] = m.contact_err_email();
		else localized[field.name] = errors[field.name];
	}
	return localized;
}

export const load: PageServerLoad = () => {
	return {
		honeypot: HONEYPOT,
		icons: [
			'lucide:mail',
			'lucide:send',
			'mdi:github',
			'mdi:linkedin',
			'lucide:globe',
			'lucide:check'
		]
	};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const data = await request.formData();

		// Pretend it worked so bots don't retry.
		if (formString(data, HONEYPOT).trim() !== '') return { sent: true };

		const { values, errors } = parseFields(CONTACT_FIELDS, data);
		if (Object.keys(errors).length > 0) {
			return fail(400, { values, errors: localizeErrors(values, errors) });
		}

		if (!locals.db) {
			return fail(503, { values, errors: { form: m.contact_err_unavailable() } });
		}

		try {
			await createMessage(locals.db, {
				name: String(values.name),
				email: String(values.email),
				body: String(values.body)
			});
		} catch (err) {
			console.error('[contact] createMessage failed:', err);
			return fail(500, { values, errors: { form: m.contact_err_failed() } });
		}

		return { sent: true };
	}
};
