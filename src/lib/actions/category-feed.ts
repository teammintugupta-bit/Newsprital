"use server";
import { getCategoryPage } from "@/lib/data/articles";

/** Fetches the next page of a category's native articles for the "Load
 * More" button on the category page — kept as its own tiny action (rather
 * than exporting the server-only data function directly) because a Client
 * Component can only call a "use server" function, never import from a
 * "server-only" data module. */
export async function loadMoreCategoryArticles(
  slug: string,
  offset: number,
  limit = 12
) {
  return getCategoryPage(slug, limit, offset);
}
