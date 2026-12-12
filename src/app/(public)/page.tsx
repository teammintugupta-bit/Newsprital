import { BreakingTicker } from "@/components/public/breaking-ticker";
import { HeroSlider } from "@/components/public/hero-slider";
import { ArticleCard } from "@/components/public/article-card";
import { SectionHeading } from "@/components/public/section-heading";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { NewsletterCta } from "@/components/public/newsletter-cta";
import { ExternalNewsSection } from "@/components/public/external-news-section";
import { getExternalHindiNews } from "@/lib/external-news";
import {
  getBreakingNews,
  getFeaturedArticles,
  getLatestArticles,
  getTrendingArticles,
  getEditorials,
  getArticlesByCategorySlug,
} from "@/lib/data/articles";
import { getHomepageSections } from "@/lib/data/site";
import { Flame } from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const [sections, breaking, featured, latest, trending, editorials, externalNews] = await Promise.all([
    getHomepageSections(),
    getBreakingNews(10),
    getFeaturedArticles(5),
    getLatestArticles(8),
    getTrendingArticles(6),
    getEditorials(3),
    getExternalHindiNews(8),
  ]);

  const categoryBlocks = await Promise.all(
    sections
      .filter((s) => s.type === "category_block")
      .map(async (s) => {
        const cfg = (s.config ?? {}) as { categorySlug?: string; limit?: number };
        if (!cfg.categorySlug) return null;
        const items = await getArticlesByCategorySlug(cfg.categorySlug, cfg.limit ?? 4);
        return { section: s, items };
      })
  );

  return (
    <div>
      <BreakingTicker items={breaking.map((b) => ({ slug: b.slug, title: b.title }))} />

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-14">
        {/* Hero */}
        <ScrollReveal>
          <HeroSlider articles={featured} />
        </ScrollReveal>

        {/* Latest grid */}
        <ScrollReveal>
          <SectionHeading title="ताज़ा खबरें" href="/category/latest" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {latest.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </ScrollReveal>

        {/* External Hindi news feed — shown until the editorial team publishes its own content */}
        <ScrollReveal>
          <ExternalNewsSection items={externalNews} />
        </ScrollReveal>

        {/* Trending + Ad sidebar layout */}
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <SectionHeading title="ट्रेंडिंग" accent="#D4A017" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {trending.map((a, i) => (
                  <div key={a.slug} className="relative">
                    <span className="absolute -left-2 -top-2 z-10 w-8 h-8 rounded-full bg-ink-900 text-white font-display font-bold flex items-center justify-center text-sm shadow-lg">
                      {i + 1}
                    </span>
                    <ArticleCard article={a} size="sm" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div className="rounded-xl border border-dashed border-ink-200 dark:border-ink-700 p-6 text-center text-ink-400 text-sm">
                विज्ञापन स्थान
                <div className="text-xs mt-1">(Homepage Sidebar Ad)</div>
              </div>
              <div className="rounded-xl bg-ink-900 text-white p-5">
                <div className="flex items-center gap-2 font-display font-bold mb-3">
                  <Flame className="w-5 h-5 text-brand-500" /> अभी चर्चा में
                </div>
                <ul className="space-y-3 text-sm">
                  {trending.slice(0, 5).map((a, i) => (
                    <li key={a.slug} className="flex gap-2">
                      <span className="text-brand-500 font-display font-bold">{i + 1}</span>
                      <a href={`/article/${a.slug}`} className="hover:underline line-clamp-2">
                        {a.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Category blocks */}
        {categoryBlocks.map((block) =>
          block && block.items.length > 0 ? (
            <ScrollReveal key={block.section.sectionKey}>
              <SectionHeading
                title={block.section.title}
                href={`/category/${(block.section.config as { categorySlug?: string })?.categorySlug}`}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {block.items.map((a) => (
                  <ArticleCard key={a.slug} article={a} />
                ))}
              </div>
            </ScrollReveal>
          ) : null
        )}

        {/* Editorials */}
        {editorials.length > 0 && (
          <ScrollReveal>
            <SectionHeading title="संपादकीय" accent="#9333EA" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {editorials.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </ScrollReveal>
        )}

        <ScrollReveal>
          <NewsletterCta />
        </ScrollReveal>
      </div>
    </div>
  );
}
