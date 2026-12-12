CREATE TABLE `activity_logs` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`action` varchar(150) NOT NULL,
	`subject_type` varchar(100),
	`subject_id` varchar(50),
	`description` varchar(500),
	`properties` json,
	`ip_address` varchar(50),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `activity_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `advertisements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`placement_slot` enum('homepage_top','homepage_sidebar','article_inline','article_sidebar','category_top','footer') NOT NULL,
	`image_url` varchar(500),
	`link_url` varchar(500),
	`html_snippet` text,
	`start_date` timestamp,
	`end_date` timestamp,
	`is_active` boolean NOT NULL DEFAULT true,
	`impressions` bigint NOT NULL DEFAULT 0,
	`clicks` bigint NOT NULL DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `advertisements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `article_gallery_images` (
	`id` int AUTO_INCREMENT NOT NULL,
	`article_id` bigint NOT NULL,
	`media_id` int NOT NULL,
	`caption` varchar(500),
	`order` int NOT NULL DEFAULT 0,
	CONSTRAINT `article_gallery_images_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `article_revisions` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`article_id` bigint NOT NULL,
	`edited_by` int NOT NULL,
	`title` varchar(500) NOT NULL,
	`content` longtext NOT NULL,
	`change_summary` varchar(500),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `article_revisions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `article_tags` (
	`article_id` bigint NOT NULL,
	`tag_id` int NOT NULL,
	CONSTRAINT `article_tags_article_id_tag_id_pk` PRIMARY KEY(`article_id`,`tag_id`)
);
--> statement-breakpoint
CREATE TABLE `article_view_events` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`article_id` bigint NOT NULL,
	`user_id` int,
	`ip_hash` varchar(64),
	`referrer` varchar(500),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `article_view_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `articles` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`slug` varchar(500) NOT NULL,
	`excerpt` text,
	`content` longtext NOT NULL,
	`content_html` longtext,
	`featured_image_id` int,
	`author_id` int NOT NULL,
	`editor_id` int,
	`category_id` int NOT NULL,
	`state_category_id` int,
	`status` enum('draft','pending_review','approved','scheduled','published','archived','rejected') NOT NULL DEFAULT 'draft',
	`is_featured` boolean NOT NULL DEFAULT false,
	`is_breaking` boolean NOT NULL DEFAULT false,
	`is_trending` boolean NOT NULL DEFAULT false,
	`is_premium` boolean NOT NULL DEFAULT false,
	`is_editorial` boolean NOT NULL DEFAULT false,
	`article_type` enum('news','video','gallery','editorial') NOT NULL DEFAULT 'news',
	`video_url` varchar(500),
	`reading_time_minutes` int NOT NULL DEFAULT 1,
	`views_count` bigint NOT NULL DEFAULT 0,
	`published_at` timestamp,
	`scheduled_at` timestamp,
	`seo_title` varchar(255),
	`seo_description` varchar(500),
	`og_image` varchar(500),
	`canonical_url` varchar(500),
	`language` varchar(10) NOT NULL DEFAULT 'hi',
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `articles_slug_idx` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `bookmarks` (
	`user_id` int NOT NULL,
	`article_id` bigint NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `bookmarks_user_id_article_id_pk` PRIMARY KEY(`user_id`,`article_id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name_hi` varchar(150) NOT NULL,
	`name_en` varchar(150) NOT NULL,
	`slug` varchar(150) NOT NULL,
	`description` text,
	`parent_id` int,
	`icon` varchar(100),
	`color` varchar(20),
	`type` enum('category','state') NOT NULL DEFAULT 'category',
	`order` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`show_in_menu` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_slug_idx` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `comments` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`article_id` bigint NOT NULL,
	`user_id` int NOT NULL,
	`parent_id` bigint,
	`content` text NOT NULL,
	`status` enum('pending','approved','spam','rejected') NOT NULL DEFAULT 'pending',
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `followed_categories` (
	`user_id` int NOT NULL,
	`category_id` int NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `followed_categories_user_id_category_id_pk` PRIMARY KEY(`user_id`,`category_id`)
);
--> statement-breakpoint
CREATE TABLE `homepage_sections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`section_key` varchar(100) NOT NULL,
	`title` varchar(150) NOT NULL,
	`type` enum('breaking_ticker','hero_slider','latest_grid','trending_list','category_block','video_block','gallery_block','editorial_block','ad_slot','newsletter_cta') NOT NULL,
	`config` json,
	`order` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `homepage_sections_id` PRIMARY KEY(`id`),
	CONSTRAINT `homepage_sections_section_key_unique` UNIQUE(`section_key`)
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` int AUTO_INCREMENT NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`path` varchar(500) NOT NULL,
	`url` varchar(500) NOT NULL,
	`mime_type` varchar(100) NOT NULL,
	`type` enum('image','video','document') NOT NULL DEFAULT 'image',
	`size` bigint NOT NULL DEFAULT 0,
	`width` int,
	`height` int,
	`alt_text` varchar(255),
	`caption` varchar(500),
	`uploaded_by` int,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `media_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `newsletter_subscribers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(191) NOT NULL,
	`name` varchar(150),
	`is_active` boolean NOT NULL DEFAULT true,
	`preferences` json,
	`unsubscribe_token` varchar(191),
	`subscribed_at` timestamp DEFAULT (now()),
	CONSTRAINT `newsletter_subscribers_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsletter_email_idx` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`group` varchar(50) NOT NULL DEFAULT 'general',
	CONSTRAINT `permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `permissions_name_unique` UNIQUE(`name`),
	CONSTRAINT `permissions_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `reading_history` (
	`id` bigint AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`article_id` bigint NOT NULL,
	`viewed_at` timestamp DEFAULT (now()),
	CONSTRAINT `reading_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `role_permissions` (
	`role_id` int NOT NULL,
	`permission_id` int NOT NULL,
	CONSTRAINT `role_permissions_role_id_permission_id_pk` PRIMARY KEY(`role_id`,`permission_id`)
);
--> statement-breakpoint
CREATE TABLE `roles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(50) NOT NULL,
	`slug` varchar(50) NOT NULL,
	`description` varchar(255),
	`level` int NOT NULL DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `roles_id` PRIMARY KEY(`id`),
	CONSTRAINT `roles_name_unique` UNIQUE(`name`),
	CONSTRAINT `roles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` varchar(150) NOT NULL,
	`value` longtext,
	`type` enum('string','json','boolean','number') NOT NULL DEFAULT 'string',
	`group` varchar(50) NOT NULL DEFAULT 'general',
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`plan` enum('free','premium_monthly','premium_yearly') NOT NULL DEFAULT 'free',
	`status` enum('active','cancelled','expired','trialing') NOT NULL DEFAULT 'active',
	`starts_at` timestamp DEFAULT (now()),
	`ends_at` timestamp,
	`provider` varchar(50),
	`provider_sub_id` varchar(191),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tags` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `tags_id` PRIMARY KEY(`id`),
	CONSTRAINT `tags_slug_idx` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`newsletter_opt_in` boolean NOT NULL DEFAULT true,
	`dark_mode` boolean NOT NULL DEFAULT false,
	`language` varchar(10) NOT NULL DEFAULT 'hi',
	CONSTRAINT `user_preferences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`email` varchar(191) NOT NULL,
	`email_verified_at` timestamp,
	`password` varchar(255) NOT NULL,
	`role_id` int NOT NULL DEFAULT 2,
	`avatar` varchar(500),
	`bio` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`last_login_at` timestamp,
	`remember_token` varchar(100),
	`password_reset_token` varchar(191),
	`password_reset_expires_at` timestamp,
	`email_verification_token` varchar(191),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_idx` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `activity_logs_user_idx` ON `activity_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `revisions_article_idx` ON `article_revisions` (`article_id`);--> statement-breakpoint
CREATE INDEX `view_events_article_idx` ON `article_view_events` (`article_id`);--> statement-breakpoint
CREATE INDEX `articles_status_idx` ON `articles` (`status`);--> statement-breakpoint
CREATE INDEX `articles_published_idx` ON `articles` (`published_at`);--> statement-breakpoint
CREATE INDEX `articles_category_idx` ON `articles` (`category_id`);--> statement-breakpoint
CREATE INDEX `articles_author_idx` ON `articles` (`author_id`);--> statement-breakpoint
CREATE INDEX `articles_breaking_idx` ON `articles` (`is_breaking`);--> statement-breakpoint
CREATE INDEX `articles_featured_idx` ON `articles` (`is_featured`);--> statement-breakpoint
CREATE INDEX `articles_trending_idx` ON `articles` (`is_trending`);--> statement-breakpoint
CREATE INDEX `comments_article_idx` ON `comments` (`article_id`);--> statement-breakpoint
CREATE INDEX `reading_history_user_idx` ON `reading_history` (`user_id`);