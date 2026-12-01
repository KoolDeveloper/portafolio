import type { Cookies } from '@sveltejs/kit';

/**
 * Single-admin auth: the password lives in the ADMIN_PASSWORD secret and the
 * session is a stateless cookie `<expiresAt>.<hmac(expiresAt)>` signed with SESSION_SECRET.
 */

export const SESSION_COOKIE = 'p5_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

const encoder = new TextEncoder();

function importKey(secret: string) {
	return crypto.subtle.importKey(
		'raw',
		encoder.encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign', 'verify']
	);
}

function toHex(buffer: ArrayBuffer): string {
	return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> | null {
	if (!/^[0-9a-f]+$/.test(hex) || hex.length % 2 !== 0) return null;
	const bytes = new Uint8Array(hex.length / 2);
	for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
	return bytes;
}

export interface AuthEnv {
	ADMIN_PASSWORD?: string;
	SESSION_SECRET?: string;
}

export function isAuthConfigured(env: AuthEnv | undefined): env is Required<AuthEnv> {
	return Boolean(env?.ADMIN_PASSWORD && env.SESSION_SECRET && env.SESSION_SECRET.length >= 32);
}

/** Constant-time password check (compares HMACs instead of the raw strings). */
export async function checkPassword(env: Required<AuthEnv>, candidate: string): Promise<boolean> {
	const key = await importKey(env.SESSION_SECRET);
	const expected = await crypto.subtle.sign('HMAC', key, encoder.encode(env.ADMIN_PASSWORD));
	return crypto.subtle.verify('HMAC', key, expected, encoder.encode(candidate));
}

export async function createSession(env: Required<AuthEnv>, cookies: Cookies): Promise<void> {
	const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
	const key = await importKey(env.SESSION_SECRET);
	const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(String(expiresAt)));

	cookies.set(SESSION_COOKIE, `${expiresAt}.${toHex(signature)}`, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: SESSION_TTL_SECONDS
	});
}

export function destroySession(cookies: Cookies): void {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

export async function verifySession(
	env: AuthEnv | undefined,
	token: string | undefined
): Promise<boolean> {
	if (!token || !isAuthConfigured(env)) return false;

	const [expiresAt, signatureHex] = token.split('.');
	const signature = signatureHex ? fromHex(signatureHex) : null;
	if (!expiresAt || !signature || !/^\d+$/.test(expiresAt)) return false;
	if (Number(expiresAt) < Date.now() / 1000) return false;

	const key = await importKey(env.SESSION_SECRET);
	return crypto.subtle.verify('HMAC', key, signature, encoder.encode(expiresAt));
}
