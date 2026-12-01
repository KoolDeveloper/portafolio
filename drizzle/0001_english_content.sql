ALTER TABLE `job` ADD `role_en` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `job` ADD `description_en` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `job` ADD `highlights_en` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `title_en` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `tagline_en` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `bio_en` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `project` ADD `title_en` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `project` ADD `summary_en` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `project` ADD `description_en` text DEFAULT '' NOT NULL;