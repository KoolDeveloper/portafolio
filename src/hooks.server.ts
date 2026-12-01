import type { RequestEvent } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { env } from 'cloudflare:workers';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { getDb } from '#lib/server/db/index.ts';
import { SESSION_COOKIE, verifySession } from '#lib/server/auth.ts';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		return resolve(
			{ ...event, request },
			{
				transformPageChunk: ({ html }) =>
					html
						.replace('%paraglide.lang%', locale)
						.replace('%paraglide.dir%', getTextDirection(locale))
			}
		);
	});

const PUBLIC_DASHBOARD_ROUTES = new Set(['/dashboard/login']);

async function prepareLocals(event: RequestEvent): Promise<void> {
	// Kit 3 + adapter-cloudflare expose bindings through `cloudflare:workers` (emulated in dev).
	event.locals.db = env.DB ? getDb(env.DB) : null;
	event.locals.isAdmin = await verifySession(env, event.cookies.get(SESSION_COOKIE));
}

/** True when the request targets a protected dashboard route without a valid session. */
function needsLogin(event: RequestEvent): boolean {
	const routeId = event.route.id;
	if (!routeId?.startsWith('/dashboard') || PUBLIC_DASHBOARD_ROUTES.has(routeId)) return false;
	return !event.locals.isAdmin;
}

// Composed by hand: Kit's `sequence()` loses its request store when chained with
// `paraglideMiddleware`, which made every request fail with a 500.
export const handle: Handle = async (input) => {
	await prepareLocals(input.event);
	// A thrown redirect() is not converted into a response inside `handle`, so build it directly.
	if (needsLogin(input.event)) {
		return new Response(null, { status: 303, headers: { location: '/dashboard/login' } });
	}
	return handleParaglide(input);
};
