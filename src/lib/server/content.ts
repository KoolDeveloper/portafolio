import { asc, desc, eq } from 'drizzle-orm';
import type { Database } from './db';
import { job, message, profile, project, skill } from './db/schema';
import type { Job, Profile, Project, Skill } from './db/schema';
import type { CollectionKey, FieldDef, FieldValues } from '#lib/content/fields.ts';

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export interface ParsedForm {
	values: FieldValues;
	errors: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const ICON_RE = /^[a-z0-9]+(-[a-z0-9]+)*:[a-z0-9]+(-[a-z0-9]+)*$/;

function isHttpUrl(value: string): boolean {
	try {
		const url = new URL(value);
		return url.protocol === 'http:' || url.protocol === 'https:';
	} catch {
		return false;
	}
}

/** Reads and validates every field from FormData. `values` always echoes the input back. */
export function parseFields(fields: readonly FieldDef[], data: FormData): ParsedForm {
	const values: FieldValues = {};
	const errors: Record<string, string> = {};

	for (const field of fields) {
		const raw = data.get(field.name);
		const str = typeof raw === 'string' ? raw.trim() : '';

		if (field.type === 'checkbox') {
			values[field.name] = raw === 'on' || raw === 'true';
			continue;
		}

		if (field.type === 'number') {
			const num = Number(str);
			values[field.name] = str === '' || Number.isNaN(num) ? str : Math.trunc(num);
			if (str === '') {
				if (field.required) errors[field.name] = 'Obligatorio.';
				else values[field.name] = 0;
			} else if (!Number.isFinite(num)) {
				errors[field.name] = 'Debe ser un número.';
			} else if (field.min !== undefined && num < field.min) {
				errors[field.name] = `Mínimo ${field.min}.`;
			} else if (field.max !== undefined && num > field.max) {
				errors[field.name] = `Máximo ${field.max}.`;
			}
			continue;
		}

		values[field.name] = str;

		if (str === '') {
			if (field.required) errors[field.name] = 'Obligatorio.';
			continue;
		}

		if (field.max !== undefined && str.length > field.max) {
			errors[field.name] = `Máximo ${field.max} caracteres.`;
			continue;
		}

		switch (field.type) {
			case 'url':
				if (!isHttpUrl(str)) errors[field.name] = 'URL inválida (http/https).';
				break;
			case 'email':
				if (!EMAIL_RE.test(str)) errors[field.name] = 'Email inválido.';
				break;
			case 'month':
				if (!MONTH_RE.test(str)) errors[field.name] = 'Formato AAAA-MM.';
				break;
			case 'icon':
				if (!ICON_RE.test(str)) errors[field.name] = 'Formato prefijo:nombre (ej. lucide:code).';
				break;
			case 'select':
				if (!field.options?.some((o) => o.value === str)) errors[field.name] = 'Opción inválida.';
				break;
		}
	}

	return { values, errors };
}

/* ------------------------------------------------------------------ */
/* Public reads (never throw: a broken DB shouldn't take the site down) */
/* ------------------------------------------------------------------ */

export const DEFAULT_PROFILE: Profile = {
	id: 1,
	name: 'Tu Nombre',
	codename: 'PHANTOM',
	title: 'Desarrollador/a',
	tagline: 'Edita esta información desde el dashboard.',
	titleEn: 'Developer',
	taglineEn: 'Edit this information from the dashboard.',
	bioEn: '',
	bio: '',
	location: '',
	email: '',
	github: '',
	linkedin: '',
	website: '',
	available: true
};

async function safe<T>(label: string, fallback: T, query: () => Promise<T>): Promise<T> {
	try {
		return await query();
	} catch (err) {
		console.error(`[content] ${label} failed:`, err);
		return fallback;
	}
}

export function getProfile(db: Database | null): Promise<Profile> {
	if (!db) return Promise.resolve(DEFAULT_PROFILE);
	return safe('getProfile', DEFAULT_PROFILE, async () => {
		const row = await db.query.profile.findFirst({ where: eq(profile.id, 1) });
		return row ?? DEFAULT_PROFILE;
	});
}

export function listSkills(db: Database | null): Promise<Skill[]> {
	if (!db) return Promise.resolve([]);
	return safe('listSkills', [], () =>
		db.select().from(skill).orderBy(asc(skill.sortOrder), desc(skill.level), asc(skill.name))
	);
}

export function listJobs(db: Database | null): Promise<Job[]> {
	if (!db) return Promise.resolve([]);
	return safe('listJobs', [], () =>
		db.select().from(job).orderBy(asc(job.sortOrder), desc(job.startDate))
	);
}

export function listProjects(db: Database | null, opts: { featuredOnly?: boolean } = {}) {
	if (!db) return Promise.resolve([] as Project[]);
	return safe('listProjects', [] as Project[], () =>
		db
			.select()
			.from(project)
			.where(opts.featuredOnly ? eq(project.featured, true) : undefined)
			.orderBy(desc(project.featured), asc(project.sortOrder), asc(project.title))
	);
}

/* ------------------------------------------------------------------ */
/* Dashboard writes                                                    */
/* ------------------------------------------------------------------ */

export async function saveProfile(db: Database, values: FieldValues): Promise<void> {
	const data = { ...(values as Omit<Profile, 'id'>), id: 1 };
	await db.insert(profile).values(data).onConflictDoUpdate({ target: profile.id, set: data });
}

export async function listCollection(db: Database, key: CollectionKey): Promise<FieldValues[]> {
	switch (key) {
		case 'skills':
			return listSkills(db);
		case 'jobs':
			return listJobs(db);
		case 'projects':
			return listProjects(db);
	}
}

export async function getCollectionItem(
	db: Database,
	key: CollectionKey,
	id: string
): Promise<FieldValues | undefined> {
	switch (key) {
		case 'skills':
			return db.query.skill.findFirst({ where: eq(skill.id, id) });
		case 'jobs':
			return db.query.job.findFirst({ where: eq(job.id, id) });
		case 'projects':
			return db.query.project.findFirst({ where: eq(project.id, id) });
	}
}

/** Inserts when `id` is null, otherwise updates. Values must come from `parseFields`. */
export async function saveCollectionItem(
	db: Database,
	key: CollectionKey,
	id: string | null,
	values: FieldValues
): Promise<void> {
	switch (key) {
		case 'skills': {
			const data = values as Omit<Skill, 'id'>;
			if (id) await db.update(skill).set(data).where(eq(skill.id, id));
			else await db.insert(skill).values(data);
			return;
		}
		case 'jobs': {
			const data = values as Omit<Job, 'id'>;
			if (id) await db.update(job).set(data).where(eq(job.id, id));
			else await db.insert(job).values(data);
			return;
		}
		case 'projects': {
			const data = values as Omit<Project, 'id'>;
			if (id) await db.update(project).set(data).where(eq(project.id, id));
			else await db.insert(project).values(data);
			return;
		}
	}
}

export async function deleteCollectionItem(
	db: Database,
	key: CollectionKey,
	id: string
): Promise<void> {
	switch (key) {
		case 'skills':
			await db.delete(skill).where(eq(skill.id, id));
			return;
		case 'jobs':
			await db.delete(job).where(eq(job.id, id));
			return;
		case 'projects':
			await db.delete(project).where(eq(project.id, id));
			return;
	}
}

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

export function listMessages(db: Database) {
	return db.select().from(message).orderBy(desc(message.createdAt));
}

export async function countUnread(db: Database | null): Promise<number> {
	if (!db) return 0;
	return safe('countUnread', 0, () => db.$count(message, eq(message.read, false)));
}

export async function createMessage(
	db: Database,
	data: { name: string; email: string; body: string }
): Promise<void> {
	await db.insert(message).values(data);
}

export async function setMessageRead(db: Database, id: string, read: boolean): Promise<void> {
	await db.update(message).set({ read }).where(eq(message.id, id));
}

export async function deleteMessage(db: Database, id: string): Promise<void> {
	await db.delete(message).where(eq(message.id, id));
}

/** Reads a FormData entry as a string (files and missing entries become ''). */
export function formString(data: FormData, name: string): string {
	const value = data.get(name);
	return typeof value === 'string' ? value : '';
}
