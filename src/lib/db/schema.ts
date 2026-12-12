/**
 * Hindi News Platform — Database Schema (Drizzle ORM / MySQL 8)
 * ---------------------------------------------------------------
 * Covers: roles & permissions, users, articles (CMS), revisions,
 * categories, tags, media, comments, bookmarks, reading history,
 * newsletter, advertisements, settings, homepage layout,
 * activity logs and subscriptions.
 */
import {
  mysqlTable,
  varchar,
  int,
  bigint,
  text,
  longtext,
  boolean,
  timestamp,
  mysqlEnum,
  json,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/* -------------------------------------------------------------------------- */
/* Roles & Permissions                                                       */
/* -------------------------------------------------------------------------- */

export const roles = mysqlTable("roles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
  description: varchar("description", { length: 255 }),
  level: int("level").notNull().default(0), // higher = more privileged
  createdAt: timestamp("created_at").defaultNow(),
});

export const permissions = mysqlTable("permissions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  group: varchar("group", { length: 50 }).notNull().default("general"),
});

export const rolePermissions = mysqlTable(
  "role_permissions",
  {
    roleId: int("role_id").notNull(),
    permissionId: int("permission_id").notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.roleId, t.permissionId] }),
  })
);

/* -------------------------------------------------------------------------- */
/* Users                                                                     */
/* -------------------------------------------------------------------------- */

export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 150 }).notNull(),
    email: varchar("email", { length: 191 }).notNull(),
    emailVerifiedAt: timestamp("email_verified_at"),
    password: varchar("password", { length: 255 }).notNull(),
    roleId: int("role_id").notNull().default(2), // default: "user"
    avatar: varchar("avatar", { length: 500 }),
    bio: text("bio"),
    isActive: boolean("is_active").notNull().default(true),
    lastLoginAt: timestamp("last_login_at"),
    rememberToken: varchar("remember_token", { length: 100 }),
    passwordResetToken: varchar("password_reset_token", { length: 191 }),
    passwordResetExpiresAt: timestamp("password_reset_expires_at"),
    emailVerificationToken: varchar("email_verification_token", { length: 191 }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  },
  (t) => ({
    emailIdx: uniqueIndex("users_email_idx").on(t.email),
  })
);

export const userPreferences = mysqlTable("user_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  newsletterOptIn: boolean("newsletter_opt_in").notNull().default(true),
  darkMode: boolean("dark_mode").notNull().default(false),
  language: varchar("language", { length: 10 }).notNull().default("hi"),
});

export const followedCategories = mysqlTable(
  "followed_categories",
  {
    userId: int("user_id").notNull(),
    categoryId: int("category_id").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.userId, t.categoryId] }) })
);

export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  plan: mysqlEnum("plan", ["free", "premium_monthly", "premium_yearly"])
    .notNull()
    .default("free"),
  status: mysqlEnum("status", ["active", "cancelled", "expired", "trialing"])
    .notNull()
    .default("active"),
  startsAt: timestamp("starts_at").defaultNow(),
  endsAt: timestamp("ends_at"),
  provider: varchar("provider", { length: 50 }),
  providerSubId: varchar("provider_sub_id", { length: 191 }),
  createdAt: timestamp("created_at").defaultNow(),
});

/* -------------------------------------------------------------------------- */
/* Taxonomy: Categories & Tags                                               */
/* -------------------------------------------------------------------------- */

export const categories = mysqlTable(
  "categories",
  {
    id: int("id").autoincrement().primaryKey(),
    nameHi: varchar("name_hi", { length: 150 }).notNull(),
    nameEn: varchar("name_en", { length: 150 }).notNull(),
    slug: varchar("slug", { length: 150 }).notNull(),
    description: text("description"),
    parentId: int("parent_id"),
    icon: varchar("icon", { length: 100 }),
    color: varchar("color", { length: 20 }),
    type: mysqlEnum("type", ["category", "state"]).notNull().default("category"),
    order: int("order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    showInMenu: boolean("show_in_menu").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  },
  (t) => ({
    slugIdx: uniqueIndex("categories_slug_idx").on(t.slug),
  })
);

export const tags = mysqlTable(
  "tags",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    slug: varchar("slug", { length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({ slugIdx: uniqueIndex("tags_slug_idx").on(t.slug) })
);

/* -------------------------------------------------------------------------- */
/* Media Library                                                             */
/* -------------------------------------------------------------------------- */

export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  path: varchar("path", { length: 500 }).notNull(),
  url: varchar("url", { length: 500 }).notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  type: mysqlEnum("type", ["image", "video", "document"]).notNull().default("image"),
  size: bigint("size", { mode: "number" }).notNull().default(0),
  width: int("width"),
  height: int("height"),
  altText: varchar("alt_text", { length: 255 }),
  caption: varchar("caption", { length: 500 }),
  uploadedBy: int("uploaded_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

/* -------------------------------------------------------------------------- */
/* Articles (core CMS)                                                       */
/* -------------------------------------------------------------------------- */

export const articleStatusEnum = [
  "draft",
  "pending_review",
  "approved",
  "scheduled",
  "published",
  "archived",
  "rejected",
] as const;

export const articles = mysqlTable(
  "articles",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    title: varchar("title", { length: 500 }).notNull(),
    slug: varchar("slug", { length: 500 }).notNull(),
    excerpt: text("excerpt"),
    content: longtext("content").notNull(), // TipTap JSON serialized as string, plus rendered HTML cache
    contentHtml: longtext("content_html"),
    featuredImageId: int("featured_image_id"),
    authorId: int("author_id").notNull(),
    editorId: int("editor_id"), // last editor who approved/edited
    categoryId: int("category_id").notNull(),
    stateCategoryId: int("state_category_id"), // optional state-wise tag
    status: mysqlEnum("status", articleStatusEnum).notNull().default("draft"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isBreaking: boolean("is_breaking").notNull().default(false),
    isTrending: boolean("is_trending").notNull().default(false),
    isPremium: boolean("is_premium").notNull().default(false),
    isEditorial: boolean("is_editorial").notNull().default(false),
    articleType: mysqlEnum("article_type", ["news", "video", "gallery", "editorial"])
      .notNull()
      .default("news"),
    videoUrl: varchar("video_url", { length: 500 }),
    readingTimeMinutes: int("reading_time_minutes").notNull().default(1),
    viewsCount: bigint("views_count", { mode: "number" }).notNull().default(0),
    publishedAt: timestamp("published_at"),
    scheduledAt: timestamp("scheduled_at"),
    seoTitle: varchar("seo_title", { length: 255 }),
    seoDescription: varchar("seo_description", { length: 500 }),
    ogImage: varchar("og_image", { length: 500 }),
    canonicalUrl: varchar("canonical_url", { length: 500 }),
    language: varchar("language", { length: 10 }).notNull().default("hi"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  },
  (t) => ({
    slugIdx: uniqueIndex("articles_slug_idx").on(t.slug),
    statusIdx: index("articles_status_idx").on(t.status),
    publishedIdx: index("articles_published_idx").on(t.publishedAt),
    categoryIdx: index("articles_category_idx").on(t.categoryId),
    authorIdx: index("articles_author_idx").on(t.authorId),
    breakingIdx: index("articles_breaking_idx").on(t.isBreaking),
    featuredIdx: index("articles_featured_idx").on(t.isFeatured),
    trendingIdx: index("articles_trending_idx").on(t.isTrending),
  })
);

export const articleTags = mysqlTable(
  "article_tags",
  {
    articleId: bigint("article_id", { mode: "number" }).notNull(),
    tagId: int("tag_id").notNull(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.articleId, t.tagId] }) })
);

export const articleGalleryImages = mysqlTable(
  "article_gallery_images",
  {
    id: int("id").autoincrement().primaryKey(),
    articleId: bigint("article_id", { mode: "number" }).notNull(),
    mediaId: int("media_id").notNull(),
    caption: varchar("caption", { length: 500 }),
    order: int("order").notNull().default(0),
  }
);

export const articleRevisions = mysqlTable(
  "article_revisions",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    articleId: bigint("article_id", { mode: "number" }).notNull(),
    editedBy: int("edited_by").notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    content: longtext("content").notNull(),
    changeSummary: varchar("change_summary", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({ articleIdx: index("revisions_article_idx").on(t.articleId) })
);

/* -------------------------------------------------------------------------- */
/* Engagement: Comments, Bookmarks, Reading History                         */
/* -------------------------------------------------------------------------- */

export const comments = mysqlTable(
  "comments",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    articleId: bigint("article_id", { mode: "number" }).notNull(),
    userId: int("user_id").notNull(),
    parentId: bigint("parent_id", { mode: "number" }),
    content: text("content").notNull(),
    status: mysqlEnum("status", ["pending", "approved", "spam", "rejected"])
      .notNull()
      .default("pending"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  },
  (t) => ({ articleIdx: index("comments_article_idx").on(t.articleId) })
);

export const bookmarks = mysqlTable(
  "bookmarks",
  {
    userId: int("user_id").notNull(),
    articleId: bigint("article_id", { mode: "number" }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.userId, t.articleId] }) })
);

export const readingHistory = mysqlTable(
  "reading_history",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    userId: int("user_id").notNull(),
    articleId: bigint("article_id", { mode: "number" }).notNull(),
    viewedAt: timestamp("viewed_at").defaultNow(),
  },
  (t) => ({ userIdx: index("reading_history_user_idx").on(t.userId) })
);

/* -------------------------------------------------------------------------- */
/* Newsletter & Advertisements                                               */
/* -------------------------------------------------------------------------- */

export const newsletterSubscribers = mysqlTable(
  "newsletter_subscribers",
  {
    id: int("id").autoincrement().primaryKey(),
    email: varchar("email", { length: 191 }).notNull(),
    name: varchar("name", { length: 150 }),
    isActive: boolean("is_active").notNull().default(true),
    preferences: json("preferences"),
    unsubscribeToken: varchar("unsubscribe_token", { length: 191 }),
    subscribedAt: timestamp("subscribed_at").defaultNow(),
  },
  (t) => ({ emailIdx: uniqueIndex("newsletter_email_idx").on(t.email) })
);

// Browser push subscriptions (breaking-news alerts). `endpoint` is a push
// service URL that can run well past the ~767-byte limit MySQL/utf8mb4
// allows on an indexed varchar, so it's stored as `text` and deduplicated
// via a fixed-length sha256 hash instead of a unique index on the raw URL.
export const pushSubscriptions = mysqlTable(
  "push_subscriptions",
  {
    id: int("id").autoincrement().primaryKey(),
    endpoint: text("endpoint").notNull(),
    endpointHash: varchar("endpoint_hash", { length: 64 }).notNull(),
    p256dh: varchar("p256dh", { length: 255 }).notNull(),
    auth: varchar("auth", { length: 255 }).notNull(),
    userId: int("user_id"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({ endpointHashIdx: uniqueIndex("push_subscriptions_endpoint_hash_idx").on(t.endpointHash) })
);

export const advertisements = mysqlTable("advertisements", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  placementSlot: mysqlEnum("placement_slot", [
    "homepage_top",
    "homepage_sidebar",
    "article_inline",
    "article_sidebar",
    "category_top",
    "footer",
  ]).notNull(),
  imageUrl: varchar("image_url", { length: 500 }),
  linkUrl: varchar("link_url", { length: 500 }),
  htmlSnippet: text("html_snippet"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  isActive: boolean("is_active").notNull().default(true),
  impressions: bigint("impressions", { mode: "number" }).notNull().default(0),
  clicks: bigint("clicks", { mode: "number" }).notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

/* -------------------------------------------------------------------------- */
/* Site Configuration: Settings & Homepage Layout                           */
/* -------------------------------------------------------------------------- */

export const settings = mysqlTable("settings", {
  key: varchar("key", { length: 150 }).primaryKey(),
  value: longtext("value"),
  type: mysqlEnum("type", ["string", "json", "boolean", "number"]).notNull().default("string"),
  group: varchar("group", { length: 50 }).notNull().default("general"),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const homepageSections = mysqlTable("homepage_sections", {
  id: int("id").autoincrement().primaryKey(),
  sectionKey: varchar("section_key", { length: 100 }).notNull().unique(),
  title: varchar("title", { length: 150 }).notNull(),
  type: mysqlEnum("type", [
    "breaking_ticker",
    "hero_slider",
    "latest_grid",
    "trending_list",
    "category_block",
    "video_block",
    "gallery_block",
    "editorial_block",
    "ad_slot",
    "newsletter_cta",
  ]).notNull(),
  config: json("config"), // e.g. { categoryId: 3, limit: 6 }
  order: int("order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
});

/* -------------------------------------------------------------------------- */
/* Activity Logs & Analytics                                                */
/* -------------------------------------------------------------------------- */

export const activityLogs = mysqlTable(
  "activity_logs",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    userId: int("user_id"),
    action: varchar("action", { length: 150 }).notNull(),
    subjectType: varchar("subject_type", { length: 100 }),
    subjectId: varchar("subject_id", { length: 50 }),
    description: varchar("description", { length: 500 }),
    properties: json("properties"),
    ipAddress: varchar("ip_address", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({ userIdx: index("activity_logs_user_idx").on(t.userId) })
);

export const articleViewEvents = mysqlTable(
  "article_view_events",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    articleId: bigint("article_id", { mode: "number" }).notNull(),
    userId: int("user_id"),
    ipHash: varchar("ip_hash", { length: 64 }),
    referrer: varchar("referrer", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({ articleIdx: index("view_events_article_idx").on(t.articleId) })
);

/* -------------------------------------------------------------------------- */
/* Site-wide metrics — a public visitor counter, and click stats for the     */
/* syndicated external-feed items (which have no row of their own in        */
/* `articles`, so they need their own lightweight click-tracking table).    */
/* -------------------------------------------------------------------------- */

export const siteCounters = mysqlTable("site_counters", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: bigint("value", { mode: "number" }).notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const externalArticleStats = mysqlTable(
  "external_article_stats",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    link: varchar("link", { length: 600 }).notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    sourceName: varchar("source_name", { length: 100 }),
    imageUrl: varchar("image_url", { length: 600 }),
    clickCount: bigint("click_count", { mode: "number" }).notNull().default(0),
    lastClickedAt: timestamp("last_clicked_at").defaultNow().onUpdateNow(),
  },
  (t) => ({ linkIdx: uniqueIndex("external_article_stats_link_idx").on(t.link) })
);

/* -------------------------------------------------------------------------- */
/* Relations                                                                 */
/* -------------------------------------------------------------------------- */

export const usersRelations = relations(users, ({ one, many }) => ({
  role: one(roles, { fields: [users.roleId], references: [roles.id] }),
  articles: many(articles),
  comments: many(comments),
  bookmarks: many(bookmarks),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(users),
  rolePermissions: many(rolePermissions),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  author: one(users, { fields: [articles.authorId], references: [users.id] }),
  category: one(categories, { fields: [articles.categoryId], references: [categories.id] }),
  featuredImage: one(media, { fields: [articles.featuredImageId], references: [media.id] }),
  tags: many(articleTags),
  comments: many(comments),
  revisions: many(articleRevisions),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, { fields: [categories.parentId], references: [categories.id] }),
  articles: many(articles),
}));
