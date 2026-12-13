import "server-only";
import { db } from "@/lib/db";
import { articles, categories, users, media, articleTags, tags, bookmarks } from "@/lib/db/schema";
import { and, desc, eq, like, or, sql } from "drizzle-orm";

export const articleCardSelect = {
  id: articles.id,
  title: articles.title,
  slug: articles.slug,
  excerpt: articles.excerpt,
  publishedAt: articles.publishedAt,
  readingTimeMinutes: articles.readingTimeMinutes,
  viewsCount: articles.viewsCount,
  isFeatured: articles.isFeatured,
  isBreaking: articles.isBreaking,
  isTrending: articles.isTrending,
  isPremium: articles.isPremium,
  articleType: articles.articleType,
  categoryId: articles.categoryId,
  categoryNameHi: categories.nameHi,
  categorySlug: categories.slug,
  categoryColor: categories.color,
  categoryIcon: categories.icon,
  authorName: users.name,
  authorId: users.id,
  featuredImageUrl: media.url,
};

// Inner-joining media means every query built on this only ever returns
// articles that have a real uploaded featured image — an article with no
// image (or one still pointing at a since-deleted media row) simply never
// appears on the public site, on any listing, until one is attached.
function baseQuery() {
  return db
    .select(articleCardSelect)
    .from(articles)
    .innerJoin(categories, eq(articles.categoryId, categories.id))
    .innerJoin(users, eq(articles.authorId, users.id))
    .innerJoin(media, eq(articles.featuredImageId, media.id));
}

export async function getBreakingNews(limit = 8) {
  return baseQuery()
    .where(and(eq(articles.status, "published"), eq(articles.isBreaking, true)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

export async function getFeaturedArticles(limit = 5) {
  return baseQuery()
    .where(and(eq(articles.status, "published"), eq(articles.isFeatured, true)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

export async function getLatestArticles(limit = 12, offset = 0) {
  return baseQuery()
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
}

export async function getTrendingArticles(limit = 6) {
  return baseQuery()
    .where(and(eq(articles.status, "published"), eq(articles.isTrending, true)))
    .orderBy(desc(articles.viewsCount))
    .limit(limit);
}

export async function getEditorials(limit = 3) {
  return baseQuery()
    .where(and(eq(articles.status, "published"), eq(articles.isEditorial, true)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

export async function getArticlesByCategorySlug(slug: string, limit = 8, offset = 0) {
  return baseQuery()
    .where(and(eq(articles.status, "published"), eq(categories.slug, slug)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
}

// Same image requirement as baseQuery(): a native article's own page is
// only reachable once it has a real featured image, so there's no longer
// a confusing gap where an article is hidden from every listing but still
// loads fine if you have its direct link.
export async function getArticleBySlug(slug: string) {
  const [row] = await db
    .select({
      article: articles,
      categoryNameHi: categories.nameHi,
      categorySlug: categories.slug,
      categoryColor: categories.color,
      categoryIcon: categories.icon,
      authorName: users.name,
      authorBio: users.bio,
      authorAvatar: users.avatar,
      featuredImageUrl: media.url,
      featuredImageAlt: media.altText,
    })
    .from(articles)
    .innerJoin(categories, eq(articles.categoryId, categories.id))
    .innerJoin(users, eq(articles.authorId, users.id))
    .innerJoin(media, eq(articles.featuredImageId, media.id))
    .where(eq(articles.slug, slug))
    .limit(1);
  return row ?? null;
}

export async function getTagBySlug(slug: string) {
  const [row] = await db.select().from(tags).where(eq(tags.slug, slug)).limit(1);
  return row ?? null;
}

export async function getArticlesByTagSlug(slug: string, limit = 12, offset = 0) {
  return baseQuery()
    .innerJoin(articleTags, eq(articleTags.articleId, articles.id))
    .innerJoin(tags, eq(articleTags.tagId, tags.id))
    .where(and(eq(articles.status, "published"), eq(tags.slug, slug)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
}

export async function isArticleBookmarked(userId: number, articleId: number) {
  const [row] = await db
    .select({ articleId: bookmarks.articleId })
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId)))
    .limit(1);
  return !!row;
}

export async function getBookmarkedArticles(userId: number, limit = 24, offset = 0) {
  return baseQuery()
    .innerJoin(bookmarks, eq(bookmarks.articleId, articles.id))
    .where(and(eq(articles.status, "published"), eq(bookmarks.userId, userId)))
    .orderBy(desc(bookmarks.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getArticleTags(articleId: number) {
  return db
    .select({ id: tags.id, name: tags.name, slug: tags.slug })
    .from(articleTags)
    .innerJoin(tags, eq(articleTags.tagId, tags.id))
    .where(eq(articleTags.articleId, articleId));
}

export async function getRelatedArticles(categoryId: number, excludeId: number, limit = 4) {
  return baseQuery()
    .where(
      and(
        eq(articles.status, "published"),
        eq(articles.categoryId, categoryId),
        sql`${articles.id} != ${excludeId}`
      )
    )
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

export async function incrementViewCount(articleId: number) {
  await db
    .update(articles)
    .set({ viewsCount: sql`${articles.viewsCount} + 1` })
    .where(eq(articles.id, articleId));
}

export async function searchArticles(query: string, limit = 20) {
  const like_ = `%${query}%`;
  return baseQuery()
    .where(
      and(
        eq(articles.status, "published"),
        or(like(articles.title, like_), like(articles.excerpt, like_))
      )
    )
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

export async function getVideoArticles(limit = 8) {
  return baseQuery()
    .where(and(eq(articles.status, "published"), eq(articles.articleType, "video")))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

export async function getGalleryArticles(limit = 8) {
  return baseQuery()
    .where(and(eq(articles.status, "published"), eq(articles.articleType, "gallery")))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

/* ---------------------------- Admin queries ---------------------------- */

export async function getArticlesForAdmin(opts: {
  status?: string;
  authorId?: number;
  limit?: number;
  offset?: number;
  search?: string;
}) {
  const conditions = [];
  if (opts.status) conditions.push(eq(articles.status, opts.status as "draft"));
  if (opts.authorId) conditions.push(eq(articles.authorId, opts.authorId));
  if (opts.search) conditions.push(like(articles.title, `%${opts.search}%`));

  const q = db
    .select({
      id: articles.id,
      title: articles.title,
      slug: articles.slug,
      status: articles.status,
      publishedAt: articles.publishedAt,
      scheduledAt: articles.scheduledAt,
      createdAt: articles.createdAt,
      viewsCount: articles.viewsCount,
      isFeatured: articles.isFeatured,
      isBreaking: articles.isBreaking,
      categoryNameHi: categories.nameHi,
      authorName: users.name,
    })
    .from(articles)
    .innerJoin(categories, eq(articles.categoryId, categories.id))
    .innerJoin(users, eq(articles.authorId, users.id))
    .orderBy(desc(articles.updatedAt))
    .limit(opts.limit ?? 50)
    .offset(opts.offset ?? 0);

  if (conditions.length) {
    return q.where(and(...conditions));
  }
  return q;
}

export async function countArticlesByStatus() {
  const rows = await db
    .select({ status: articles.status, count: sql<number>`count(*)` })
    .from(articles)
    .groupBy(articles.status);
  return rows;
}
