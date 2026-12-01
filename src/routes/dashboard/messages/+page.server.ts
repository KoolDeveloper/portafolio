import { error, fail } from '@sveltejs/kit';
import { deleteMessage, formString, listMessages, setMessageRead } from '#lib/server/content.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.db) return { messages: [] };
	return { messages: await listMessages(locals.db) };
};

function getDb(locals: App.Locals) {
	if (!locals.db) error(503, 'Base de datos no disponible.');
	return locals.db;
}

async function getId(request: Request) {
	const id = formString(await request.formData(), 'id');
	if (!id) return null;
	return id;
}

export const actions: Actions = {
	markRead: async ({ request, locals }) => {
		const id = await getId(request);
		if (!id) return fail(400);
		await setMessageRead(getDb(locals), id, true);
	},
	markUnread: async ({ request, locals }) => {
		const id = await getId(request);
		if (!id) return fail(400);
		await setMessageRead(getDb(locals), id, false);
	},
	delete: async ({ request, locals }) => {
		const id = await getId(request);
		if (!id) return fail(400);
		await deleteMessage(getDb(locals), id);
	}
};
