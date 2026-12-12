CREATE TABLE `external_article_stats` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`link` varchar(600) NOT NULL,
	`title` varchar(500) NOT NULL,
	`source_name` varchar(100),
	`image_url` varchar(600),
	`click_count` bigint NOT NULL DEFAULT 0,
	`last_clicked_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `external_article_stats_id` PRIMARY KEY(`id`),
	CONSTRAINT `external_article_stats_link_idx` UNIQUE(`link`)
);
--> statement-breakpoint
CREATE TABLE `site_counters` (
	`key` varchar(100) NOT NULL,
	`value` bigint NOT NULL DEFAULT 0,
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `site_counters_key` PRIMARY KEY(`key`)
);
