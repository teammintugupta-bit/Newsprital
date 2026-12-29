import "server-only";
import { db } from "@/lib/db";
import { articles, categories, users, media, articleTags, tags, bookmarks } from "@/lib/db/schema";
import { and, desc, eq, like, notLike, or, sql } from "drizzle-orm";
import { containsDevanagari, getCachedCardTranslation } from "@/lib/translate";

export const articleCardSelect = {
  id: articles.id,
  title: articles.title,
  slug: articles.slug,
  excerpt: articles.excerpt,
  language: articles.language,
  publishedAt: articles.publishedAt,
  readingTimeMinutes: articles.readingTimeMinutes,
  viewsCount: articles.viewsCount,
  isFeatured: articles.isFeatured,
  isBreaking: articles.isBreaking,
  isTrending: articles.isTrending,
  isPremium: articles.isPremium,
  articleType: articles.articleType,
  categoryId: articles.categoryId,
  categoryNameEn: categories.nameEn,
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
// Every listing adds notSponsored() to its WHERE clause (TiDB does not allow a
// subquery in JOIN ... ON).
// Sponsored posts (tag slug "sponsored") stay reachable by their own link but
// never appear in listings, feeds or the news sitemap, so paid content can't be
// mistaken for reporting.
export const SPONSORED_TAG = "sponsored";
export const notSponsored = () =>
  sql`not exists (select 1 from ${articleTags} inner join ${tags} on ${articleTags.tagId} = ${tags.id} where ${articleTags.articleId} = ${articles.id} and ${tags.slug} = ${SPONSORED_TAG})`;

function baseQuery() {
  return db
    .select(articleCardSelect)
    .from(articles)
    .innerJoin(categories, eq(articles.categoryId, categories.id))
    .innerJoin(users, eq(articles.authorId, users.id))
    // Listings also skip the generic "no photo" cover graphics (see
    // hasRealPhoto): cards hide those anyway, so filtering here keeps limits,
    // section headings and "Load More" in step with what readers can see.
    .innerJoin(
      media,
      and(eq(articles.featuredImageId, media.id), notLike(media.url, "/images/articles/%.svg"))
    );
}

type CardRow = { id: number; title: string; excerpt: string | null; language: string | null };

/**
 * Every native-article listing on the public site (homepage, category
 * pages, search, tags, bookmarks, galleries, RSS) runs its rows through
 * this before rendering, so a reader never sees a raw Hindi headline now
 * that the site is English-only. Translation is cached per article
 * (see getCachedCardTranslation) so this costs a translation-API call only
 * the first time any given article is ever listed, never on repeat views.
 * Articles already authored in English (language === "en") pass through
 * untouched.
 */
async function translateCardRows<T extends CardRow>(rows: T[]): Promise<T[]> {
  const translated = await Promise.all(
    rows.map(async (row) => {
      if (row.language === "en") return row;
      const translated = await getCachedCardTranslation(row.id, row.title, row.excerpt);
      return { ...row, title: translated.title, excerpt: translated.excerpt };
    })
  );
  // Still Hindi means translation failed: leave it out until it succeeds.
  return translated.filter((row) => !containsDevanagari(row.title));
}

export async function getBreakingNews(limit = 8) {
  const rows = await baseQuery()
    .where(and(notSponsored(), eq(articles.status, "published"), eq(articles.isBreaking, true)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
  return translateCardRows(rows);
}

export async function getFeaturedArticles(limit = 5) {
  const rows = await baseQuery()
    .where(and(notSponsored(), eq(articles.status, "published"), eq(articles.isFeatured, true)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
  return translateCardRows(rows);
}

export async function getLatestArticles(limit = 12, offset = 0) {
  const rows = await baseQuery()
    .where(and(notSponsored(), eq(articles.status, "published")))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
  return translateCardRows(rows);
}

export async function getTrendingArticles(limit = 6) {
  const rows = await baseQuery()
    .where(and(notSponsored(), eq(articles.status, "published"), eq(articles.isTrending, true)))
    .orderBy(desc(articles.viewsCount))
    .limit(limit);
  return translateCardRows(rows);
}

export async function getEditorials(limit = 3) {
  const rows = await baseQuery()
    .where(and(notSponsored(), eq(articles.status, "published"), eq(articles.isEditorial, true)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
  return translateCardRows(rows);
}

export async function getCategoryPage(slug: string, limit = 8, offset = 0) {
  const rows = await baseQuery()
    .where(and(notSponsored(), eq(articles.status, "published"), eq(categories.slug, slug)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
  // rawCount is taken before hidden rows are removed, so paging stays correct.
  return { items: await translateCardRows(rows), rawCount: rows.length };
}

export async function getArticlesByCategorySlug(slug: string, limit = 8, offset = 0) {
  return (await getCategoryPage(slug, limit, offset)).items;
}

// Same image requirement as baseQuery(): a native article's own page is
// only reachable once it has a real featured image, so there's no longer
// a confusing gap where an article is hidden from every listing but still
// loads fine if you have its direct link.
export async function getArticleBySlug(slug: string) {
  const [row] = await db
    .select({
      article: articles,
      categoryNameEn: categories.nameEn,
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
  const rows = await baseQuery()
    .innerJoin(articleTags, eq(articleTags.articleId, articles.id))
    .innerJoin(tags, eq(articleTags.tagId, tags.id))
    .where(and(notSponsored(), eq(articles.status, "published"), eq(tags.slug, slug)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
  return translateCardRows(rows);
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
  const rows = await baseQuery()
    .innerJoin(bookmarks, eq(bookmarks.articleId, articles.id))
    .where(and(notSponsored(), eq(articles.status, "published"), eq(bookmarks.userId, userId)))
    .orderBy(desc(bookmarks.createdAt))
    .limit(limit)
    .offset(offset);
  return translateCardRows(rows);
}

export async function getArticleTags(articleId: number) {
  return db
    .select({ id: tags.id, name: tags.name, slug: tags.slug })
    .from(articleTags)
    .innerJoin(tags, eq(articleTags.tagId, tags.id))
    .where(eq(articleTags.articleId, articleId));
}

export async function getRelatedArticles(categoryId: number, excludeId: number, limit = 4) {
  const rows = await baseQuery()
    .where(and(notSponsored(), 
        eq(articles.status, "published"),
        eq(articles.categoryId, categoryId),
        sql`${articles.id} != ${excludeId}`
      ))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
  return translateCardRows(rows);
}

export async function incrementViewCount(articleId: number) {
  await db
    .update(articles)
    // A page view is not an edit, so updatedAt stays as it was.
    .set({ viewsCount: sql`${articles.viewsCount} + 1`, updatedAt: sql`${articles.updatedAt}` })
    .where(eq(articles.id, articleId));
}

export async function searchArticles(query: string, limit = 20) {
  const like_ = `%${query}%`;
  const rows = await baseQuery()
    .where(and(notSponsored(), 
        eq(articles.status, "published"),
        or(like(articles.title, like_), like(articles.excerpt, like_))
      ))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
  return translateCardRows(rows);
}

export async function getVideoArticles(limit = 8) {
  const rows = await baseQuery()
    .where(and(notSponsored(), eq(articles.status, "published"), eq(articles.articleType, "video")))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
  return translateCardRows(rows);
}

export async function getGalleryArticles(limit = 8) {
  const rows = await baseQuery()
    .where(and(notSponsored(), eq(articles.status, "published"), eq(articles.articleType, "gallery")))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
  return translateCardRows(rows);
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
      categoryNameEn: categories.nameEn,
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
