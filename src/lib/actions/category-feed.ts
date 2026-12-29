"use server";
import { getArticlesByCategorySlug } from "@/lib/data/articles";
import type { ArticleCardData } from "@/components/public/article-card";

/** Fetches the next page of a category's native articles for the "Load
 * More" button on the category page — kept as its own tiny action (rather
 * than exporting the server-only data function directly) because a Client
 * Component can only call a "use server" function, never import from a
 * "server-only" data module. */
export async function loadMoreCategoryArticles(
  slug: string,
  offset: number,
  limit = 12
): Promise<ArticleCardData[]> {
  return getArticlesByCategorySlug(slug, limit, offset);
}
