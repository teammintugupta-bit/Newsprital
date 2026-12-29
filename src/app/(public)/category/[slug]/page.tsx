import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { decodeSlug } from "@/lib/utils/slug";
import { getArticlesByCategorySlug } from "@/lib/data/articles";
import { getExternalEnglishNewsByKeywords } from "@/lib/external-news";
import { ExternalNewsSection } from "@/components/public/external-news-section";
import { AdSlot } from "@/components/public/ad-slot";
import { CategoryArticleFeed } from "@/components/public/category-article-feed";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

// Best-effort keyword mapping from each category to the real, live external
// feed (see src/lib/external-news.ts) — the feed is generic, not
// pre-categorized by us, so this is a filter over real headlines rather than
// a guarantee every category always has matches. Used only to supplement
// our own published articles below, never in place of them.
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  politics: ["politics", "government", "election", "parliament", "minister", "party", "lok sabha", "rajya sabha"],
  business: ["business", "market", "shares", "economy", "company", "rupee", "trade", "stock"],
  sports: ["cricket", "sports", "football", "olympics", "match", "team india", "player", "tournament"],
  entertainment: ["bollywood", "film", "actor", "actress", "cinema", "entertainment", "song", "web series"],
  technology: ["technology", "smartphone", "tech", "app", "google", "ai", "internet", "gadget"],
  education: ["education", "exam", "school", "student", "board", "university", "result", "admission"],
  health: ["health", "disease", "hospital", "doctor", "vaccine", "wellness", "treatment"],
  lifestyle: ["lifestyle", "fashion", "recipe", "travel", "trend"],
  world: ["world", "america", "china", "pakistan", "united nations", "global", "foreign"],
  national: ["india", "national", "delhi", "state", "country"],
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (!cat) return {};
  return { title: cat.nameEn, description: cat.description ?? undefined };
}

export default async function CategoryPage({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);

  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (!cat) notFound();

  // Our own published articles in this category come first and always —
  // this is the primary content of a category page. The external feed
  // (keyword-filtered, not reliably categorized) only supplements it.
  // First page only — CategoryArticleFeed below fetches further pages
  // itself via "Load More" as the reader asks for them.
  const PAGE_SIZE = 12;
  const [nativeArticles, externalItems] = await Promise.all([
    getArticlesByCategorySlug(slug, PAGE_SIZE),
    getExternalEnglishNewsByKeywords(CATEGORY_KEYWORDS[slug] ?? [cat.nameEn], 12),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <span className="w-2 h-10 rounded-full" style={{ backgroundColor: cat.color ?? "#B91C1C" }} />
        <div>
          <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white">{cat.nameEn}</h1>
          {cat.description && <p className="text-ink-500 text-sm mt-1">{cat.description}</p>}
        </div>
      </div>

      <AdSlot slot="category_top" className="mb-8" />

      {nativeArticles.length === 0 && externalItems.length === 0 ? (
        <p className="text-ink-400 py-20 text-center">
          No fresh news is available for this category right now. Please check back shortly.
        </p>
      ) : (
        <div className="space-y-10">
          {nativeArticles.length > 0 && (
            <CategoryArticleFeed
              slug={slug}
              initialArticles={nativeArticles}
              initialHasMore={nativeArticles.length === PAGE_SIZE}
            />
          )}

          {externalItems.length > 0 && (
            <ExternalNewsSection items={externalItems} title={nativeArticles.length > 0 ? "More Headlines" : "Latest News"} />
          )}
        </div>
      )}
    </div>
  );
}
