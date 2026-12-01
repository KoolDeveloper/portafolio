/**
 * Field definitions shared by the dashboard forms (client) and the validation
 * layer (server). Adding a field here + in the DB schema is all a new input needs.
 */

export type FieldType =
	'text' | 'textarea' | 'number' | 'url' | 'email' | 'month' | 'checkbox' | 'icon' | 'select';

export interface FieldDef {
	name: string;
	label: string;
	type: FieldType;
	required?: boolean;
	/** For text/textarea: max length. For number: max value. */
	max?: number;
	/** For number: min value. */
	min?: number;
	options?: readonly { value: string; label: string }[];
	placeholder?: string;
	help?: string;
	/** Spans the full form width on desktop. */
	wide?: boolean;
}

export type FieldValue = string | number | boolean;
export type FieldValues = Record<string, FieldValue>;

export const SKILL_CATEGORIES = [
	{ value: 'frontend', label: 'Frontend' },
	{ value: 'backend', label: 'Backend' },
	{ value: 'devops', label: 'DevOps / Cloud' },
	{ value: 'data', label: 'Datos' },
	{ value: 'design', label: 'Diseño' },
	{ value: 'tools', label: 'Herramientas' },
	{ value: 'soft', label: 'Habilidades blandas' },
	{ value: 'other', label: 'Otros' }
] as const;

export function categoryLabel(value: string): string {
	return SKILL_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

/** Help text shared by every English field. */
const EN_HELP = 'Opcional. Si queda vacío se muestra la versión en español.';

const sortOrderField: FieldDef = {
	name: 'sortOrder',
	label: 'Orden',
	type: 'number',
	min: -999,
	max: 999,
	help: 'Menor número = aparece primero.'
};

export const PROFILE_FIELDS: readonly FieldDef[] = [
	{ name: 'name', label: 'Nombre', type: 'text', required: true, max: 80 },
	{ name: 'codename', label: 'Alias / codename', type: 'text', max: 40, placeholder: 'JOKER' },
	{
		name: 'title',
		label: 'Título profesional (ES)',
		type: 'text',
		required: true,
		max: 100,
		placeholder: 'Desarrollador full-stack'
	},
	{
		name: 'titleEn',
		label: 'Título profesional (EN)',
		type: 'text',
		max: 100,
		placeholder: 'Full-stack developer',
		help: EN_HELP
	},
	{ name: 'location', label: 'Ubicación', type: 'text', max: 80 },
	{ name: 'tagline', label: 'Frase de presentación (ES)', type: 'text', max: 160, wide: true },
	{
		name: 'taglineEn',
		label: 'Frase de presentación (EN)',
		type: 'text',
		max: 160,
		wide: true,
		help: EN_HELP
	},
	{ name: 'bio', label: 'Sobre mí (ES)', type: 'textarea', max: 4000, wide: true },
	{ name: 'bioEn', label: 'Sobre mí (EN)', type: 'textarea', max: 4000, wide: true, help: EN_HELP },
	{ name: 'email', label: 'Email público', type: 'email', max: 120 },
	{ name: 'github', label: 'GitHub (URL)', type: 'url', max: 300 },
	{ name: 'linkedin', label: 'LinkedIn (URL)', type: 'url', max: 300 },
	{ name: 'website', label: 'Sitio web (URL)', type: 'url', max: 300 },
	{ name: 'available', label: 'Disponible para nuevos proyectos', type: 'checkbox' }
];

export const COLLECTIONS = {
	skills: {
		label: 'Skills',
		singular: 'skill',
		tag: 'ABILITIES',
		icon: 'lucide:sparkles',
		titleField: 'name',
		summary: (v: FieldValues) => `${categoryLabel(String(v.category))} · RANK ${String(v.level)}`,
		fields: [
			{ name: 'name', label: 'Nombre', type: 'text', required: true, max: 60 },
			{
				name: 'category',
				label: 'Categoría',
				type: 'select',
				required: true,
				options: SKILL_CATEGORIES
			},
			{
				name: 'level',
				label: 'Nivel (rank 1-10)',
				type: 'number',
				required: true,
				min: 1,
				max: 10
			},
			{
				name: 'icon',
				label: 'Icono (Iconify)',
				type: 'icon',
				max: 80,
				placeholder: 'logos:svelte-icon',
				help: 'Busca nombres en icon-sets.iconify.design'
			},
			sortOrderField
		]
	},
	jobs: {
		label: 'Jobs',
		singular: 'trabajo',
		tag: 'ARCHETYPES',
		icon: 'lucide:swords',
		titleField: 'role',
		summary: (v: FieldValues) =>
			`${String(v.company)} · ${String(v.startDate)} → ${String(v.endDate) || 'actualidad'}`,
		fields: [
			{ name: 'role', label: 'Rol (ES)', type: 'text', required: true, max: 100 },
			{ name: 'roleEn', label: 'Rol (EN)', type: 'text', max: 100, help: EN_HELP },
			{ name: 'company', label: 'Empresa', type: 'text', required: true, max: 100 },
			{ name: 'location', label: 'Ubicación / modalidad', type: 'text', max: 100 },
			{ name: 'startDate', label: 'Inicio', type: 'month', required: true },
			{
				name: 'endDate',
				label: 'Fin',
				type: 'month',
				help: 'Déjalo vacío si es tu trabajo actual.'
			},
			sortOrderField,
			{ name: 'description', label: 'Descripción (ES)', type: 'textarea', max: 2000, wide: true },
			{
				name: 'descriptionEn',
				label: 'Descripción (EN)',
				type: 'textarea',
				max: 2000,
				wide: true,
				help: EN_HELP
			},
			{
				name: 'highlights',
				label: 'Logros (ES)',
				type: 'textarea',
				max: 3000,
				wide: true,
				help: 'Uno por línea.'
			},
			{
				name: 'highlightsEn',
				label: 'Logros (EN)',
				type: 'textarea',
				max: 3000,
				wide: true,
				help: `Uno por línea. ${EN_HELP}`
			},
			{
				name: 'tech',
				label: 'Tecnologías',
				type: 'text',
				max: 300,
				wide: true,
				placeholder: 'Svelte, TypeScript, Cloudflare',
				help: 'Separadas por comas.'
			}
		]
	},
	projects: {
		label: 'Proyectos',
		singular: 'proyecto',
		tag: 'MISSIONS',
		icon: 'lucide:target',
		titleField: 'title',
		summary: (v: FieldValues) =>
			`${v.featured ? '★ Destacado · ' : ''}${String(v.tech) || 'sin tecnologías'}`,
		fields: [
			{ name: 'title', label: 'Título (ES)', type: 'text', required: true, max: 100 },
			{ name: 'titleEn', label: 'Título (EN)', type: 'text', max: 100, help: EN_HELP },
			{ name: 'featured', label: 'Destacado en el inicio', type: 'checkbox' },
			{
				name: 'summary',
				label: 'Resumen corto (ES)',
				type: 'text',
				required: true,
				max: 180,
				wide: true
			},
			{
				name: 'summaryEn',
				label: 'Resumen corto (EN)',
				type: 'text',
				max: 180,
				wide: true,
				help: EN_HELP
			},
			{ name: 'description', label: 'Descripción (ES)', type: 'textarea', max: 4000, wide: true },
			{
				name: 'descriptionEn',
				label: 'Descripción (EN)',
				type: 'textarea',
				max: 4000,
				wide: true,
				help: EN_HELP
			},
			{ name: 'imageUrl', label: 'Imagen (URL)', type: 'url', max: 500 },
			{ name: 'repoUrl', label: 'Repositorio (URL)', type: 'url', max: 500 },
			{ name: 'liveUrl', label: 'Demo (URL)', type: 'url', max: 500 },
			sortOrderField,
			{
				name: 'tech',
				label: 'Tecnologías',
				type: 'text',
				max: 300,
				wide: true,
				help: 'Separadas por comas.'
			}
		]
	}
} as const satisfies Record<
	string,
	{
		label: string;
		singular: string;
		tag: string;
		icon: string;
		titleField: string;
		summary: (v: FieldValues) => string;
		fields: readonly FieldDef[];
	}
>;

export type CollectionKey = keyof typeof COLLECTIONS;

export function isCollectionKey(value: string): value is CollectionKey {
	return Object.hasOwn(COLLECTIONS, value);
}

/** Default values for a blank form. */
export function emptyValues(fields: readonly FieldDef[]): FieldValues {
	return Object.fromEntries(
		fields.map((f) => [
			f.name,
			f.type === 'checkbox'
				? false
				: f.type === 'number'
					? f.min !== undefined && f.min > 0
						? f.min
						: 0
					: f.type === 'select'
						? (f.options?.[0]?.value ?? '')
						: ''
		])
	);
}

/** Splits "a, b ,c" into ['a', 'b', 'c']. */
export function splitList(value: string, separator: string | RegExp = ','): string[] {
	return value
		.split(separator)
		.map((s) => s.trim())
		.filter(Boolean);
}

/** "2024-03" -> "2024.03" */
export function formatMonth(value: string): string {
	return value ? value.replace('-', '.') : '';
}
