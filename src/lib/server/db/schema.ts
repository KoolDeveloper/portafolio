import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

const uuid = () =>
	text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID());

/** Single-row table (id = 1) with the portfolio owner's public info. */
export const profile = sqliteTable('profile', {
	id: integer('id').primaryKey(),
	name: text('name').notNull().default(''),
	codename: text('codename').notNull().default(''),
	title: text('title').notNull().default(''),
	tagline: text('tagline').notNull().default(''),
	bio: text('bio').notNull().default(''),
	/* English versions: empty = fall back to the Spanish text above */
	titleEn: text('title_en').notNull().default(''),
	taglineEn: text('tagline_en').notNull().default(''),
	bioEn: text('bio_en').notNull().default(''),
	location: text('location').notNull().default(''),
	email: text('email').notNull().default(''),
	github: text('github').notNull().default(''),
	linkedin: text('linkedin').notNull().default(''),
	website: text('website').notNull().default(''),
	available: integer('available', { mode: 'boolean' }).notNull().default(true)
});

export const skill = sqliteTable('skill', {
	id: uuid(),
	name: text('name').notNull(),
	category: text('category').notNull().default('other'),
	level: integer('level').notNull().default(5),
	icon: text('icon').notNull().default(''),
	sortOrder: integer('sort_order').notNull().default(0)
});

export const job = sqliteTable('job', {
	id: uuid(),
	role: text('role').notNull(),
	company: text('company').notNull(),
	location: text('location').notNull().default(''),
	/** YYYY-MM */
	startDate: text('start_date').notNull(),
	/** YYYY-MM, empty while it is the current job */
	endDate: text('end_date').notNull().default(''),
	description: text('description').notNull().default(''),
	/** One highlight per line */
	highlights: text('highlights').notNull().default(''),
	/* English versions: empty = fall back to the Spanish text */
	roleEn: text('role_en').notNull().default(''),
	descriptionEn: text('description_en').notNull().default(''),
	highlightsEn: text('highlights_en').notNull().default(''),
	/** Comma separated */
	tech: text('tech').notNull().default(''),
	sortOrder: integer('sort_order').notNull().default(0)
});

export const project = sqliteTable('project', {
	id: uuid(),
	title: text('title').notNull(),
	summary: text('summary').notNull().default(''),
	description: text('description').notNull().default(''),
	imageUrl: text('image_url').notNull().default(''),
	repoUrl: text('repo_url').notNull().default(''),
	liveUrl: text('live_url').notNull().default(''),
	/* English versions: empty = fall back to the Spanish text */
	titleEn: text('title_en').notNull().default(''),
	summaryEn: text('summary_en').notNull().default(''),
	descriptionEn: text('description_en').notNull().default(''),
	/** Comma separated */
	tech: text('tech').notNull().default(''),
	featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
	sortOrder: integer('sort_order').notNull().default(0)
});

/** Contact form submissions. */
export const message = sqliteTable('message', {
	id: uuid(),
	name: text('name').notNull(),
	email: text('email').notNull(),
	body: text('body').notNull(),
	read: integer('read', { mode: 'boolean' }).notNull().default(false),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

export type Profile = typeof profile.$inferSelect;
export type Skill = typeof skill.$inferSelect;
export type Job = typeof job.$inferSelect;
export type Project = typeof project.$inferSelect;
export type Message = typeof message.$inferSelect;
