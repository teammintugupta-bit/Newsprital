"use client";
import { useState, useTransition } from "react";
import { Loader2, ChevronDown } from "lucide-react";
import { ArticleCard, type ArticleCardData } from "./article-card";
import { loadMoreCategoryArticles } from "@/lib/actions/category-feed";

const PAGE_SIZE = 12;

/** The category page's native-article grid, plus a "Load More" button that
 * fetches the next page in place — more pages viewed per visit means more
 * ad impressions per session, and a flat 24-article cap with no way to see
 * older stories was leaving that on the table. Starts from the server-
 * rendered first page so the initial view needs no client round-trip. */
export function CategoryArticleFeed({
  slug,
  initialArticles,
  initialHasMore,
}: {
  slug: string;
  initialArticles: ArticleCardData[];
  initialHasMore: boolean;
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [offset, setOffset] = useState(PAGE_SIZE);
  const [isPending, startTransition] = useTransition();

  const handleLoadMore = () => {
    startTransition(async () => {
      const next = await loadMoreCategoryArticles(slug, offset, PAGE_SIZE);
      setArticles((prev) => [...prev, ...next.items]);
      setOffset(offset + PAGE_SIZE);
      if (next.rawCount < PAGE_SIZE) setHasMore(false);
    });
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {articles.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={handleLoadMore}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 font-semibold text-sm hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors disabled:opacity-60"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronDown className="w-4 h-4" />}
            {isPending ? "Loading…" : "Load More"}
          </button>
        </div>
      )}
    </>
  );
}
