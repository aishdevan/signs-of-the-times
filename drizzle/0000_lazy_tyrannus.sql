CREATE TABLE `submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`author` text NOT NULL,
	`created` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`board` text NOT NULL
);
