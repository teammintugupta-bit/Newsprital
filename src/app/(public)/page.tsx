import { BreakingTicker } from "@/components/public/breaking-ticker";
import { HeroSlider } from "@/components/public/hero-slider";
import { ExternalHeroSlider } from "@/components/public/external-hero-slider";
import { ArticleCard } from "@/components/public/article-card";
import { ExternalNewsSection } from "@/components/public/external-news-section";
import { SectionHeading } from "@/components/public/section-heading";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { NewsletterCta } from "@/components/public/newsletter-cta";
import { HoroscopeTeaser } from "@/components/public/horoscope-teaser";
import { AdSlot } from "@/components/public/ad-slot";
import { TrackedExternalLink } from "@/components/public/tracked-link";
import { getExternalEnglishNews } from "@/lib/external-news";
import {
  getBreakingNews,
  getFeaturedArticles,
  getLatestArticles,
  getTrendingArticles,
  getEditorials,
  getArticlesByCategorySlug,
} from "@/lib/data/articles";
import { getHomepageSections } from "@/lib/data/site";
import { hasRealPhoto } from "@/lib/utils/image";
import { getMostVisitedExternal, getMostViralExternal } from "@/lib/data/metrics";
import { Flame } from "lucide-react";

export const revalidate = 60;

function statsToFeedItems(stats: Awaited<ReturnType<typeof getMostVisitedExternal>>) {
  return stats.map((s) => ({
    id: s.link,
    title: s.title,
    description: null,
    link: s.link,
    imageUrl: s.imageUrl,
    sourceName: s.sourceName ?? "",
    pubDate: null,
  }));
}

export default async function HomePage() {
  const [sections, breaking, featured, latest, trending, editorials, externalNews, mostVisited, mostViral] =
    await Promise.all([
      getHomepageSections(),
      getBreakingNews(10),
      getFeaturedArticles(5),
      getLatestArticles(8),
      getTrendingArticles(6),
      getEditorials(3),
      getExternalEnglishNews(24),
      getMostVisitedExternal(8).catch(() => []),
      getMostViralExternal(8).catch(() => []),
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

  // The homepage blends our own published articles with real, live English
  // headlines pulled from public RSS feeds (see src/lib/external-news.ts).
  // Native articles always take the hero banner the moment any exist, led
  // by whatever was published most recently (not just whichever happens to
  // be flagged "featured") — so the moment an admin publishes something new
  // it leads the hero, and it keeps its place there for as long as it
  // remains among the 5 most recently published articles. They also get a
  // guaranteed slot via the ticker, the "Latest News" grid below and the
  // category blocks further down. The external feed only fills the hero,
  // and the rest of the page, when there's no native content yet so the
  // site never looks thin while the catalog builds up.
  const hasNativeContent = latest.length > 0 || featured.length > 0 || breaking.length > 0;
  const useExternalFeed = externalNews.length >= 5;
  // A slide with no real photo would otherwise show a generic placeholder
  // in a prominent hero banner — exclude those (and the shared per-category
  // "no photo available" cover graphics some older posts fall back to)
  // rather than display one.
  const withImage = (rows: typeof latest) => rows.filter((a) => hasRealPhoto(a.featuredImageUrl));
  const nativeHeroArticles = withImage(latest).slice(0, 5);
  const heroItems = externalNews.slice(0, 5);
  const latestItems = externalNews.slice(5, 13);
  const sidebarItems = externalNews.slice(13, 19);

  const tickerItems = [
    ...breaking.map((b) => ({ href: `/article/${b.slug}`, title: b.title })),
    ...externalNews.slice(0, 8).map((e) => ({ href: e.link, title: e.title })),
  ].slice(0, 10);

  return (
    <div>
      <BreakingTicker items={tickerItems} />

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-14">
        <AdSlot slot="homepage_top" />

        {/* Hero — our own articles always win this slot when any exist. */}
        <ScrollReveal>
          {nativeHeroArticles.length > 0 ? (
            <HeroSlider articles={nativeHeroArticles} />
          ) : useExternalFeed ? (
            <ExternalHeroSlider items={heroItems} />
          ) : null}
        </ScrollReveal>

        {/* Our own latest published articles — shown for every category,
            not just the four with a dedicated homepage block below, and
            never hidden just because the external feed is also running.
            This is the one guaranteed homepage slot for any newly
            published native article regardless of its category. */}
        {latest.length > 0 && (
          <ScrollReveal>
            <SectionHeading title="Latest News" accent="#B91C1C" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {latest.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </ScrollReveal>
        )}

        {/* External feed grid — supplements the native section above. When
            the feed is unavailable and we already showed native articles
            there, there's nothing additional to show here. */}
        {(useExternalFeed || !hasNativeContent) && (
          <ScrollReveal>
            <ExternalNewsSection items={latestItems} title="More Headlines" accent="#0E7490" />
          </ScrollReveal>
        )}

        {/* Trending + Ad sidebar layout */}
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {useExternalFeed ? (
                <ExternalNewsSection items={sidebarItems} title="Trending" accent="#D4A017" />
              ) : (
                <>
                  <SectionHeading title="Trending" accent="#D4A017" />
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
                </>
              )}
            </div>
            <div className="flex flex-col gap-4">
              <AdSlot slot="homepage_sidebar" />
              <div className="rounded-xl bg-ink-900 text-white p-5">
                <div className="flex items-center gap-2 font-display font-bold mb-3">
                  <Flame className="w-5 h-5 text-brand-500" /> In the News Now
                </div>
                <ul className="space-y-3 text-sm">
                  {(useExternalFeed ? externalNews.slice(0, 5) : trending.slice(0, 5)).map((item, i) => (
                    <li key={useExternalFeed ? (item as (typeof externalNews)[number]).id : (item as (typeof trending)[number]).slug} className="flex gap-2">
                      <span className="text-brand-500 font-display font-bold">{i + 1}</span>
                      {useExternalFeed ? (
                        <TrackedExternalLink
                          href={(item as (typeof externalNews)[number]).link}
                          title={(item as (typeof externalNews)[number]).title}
                          sourceName={(item as (typeof externalNews)[number]).sourceName}
                          imageUrl={(item as (typeof externalNews)[number]).imageUrl}
                          className="hover:underline line-clamp-2"
                        >
                          {item.title}
                        </TrackedExternalLink>
                      ) : (
                        <a href={`/article/${(item as (typeof trending)[number]).slug}`} className="hover:underline line-clamp-2">
                          {item.title}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Most visited / most viral — ranked from real reader click-throughs
            on the external feed (see src/lib/data/metrics.ts), not a guess.
            Naturally empty until readers start clicking, so nothing shows
            until there's real data behind it. */}
        {mostVisited.length > 0 && (
          <ScrollReveal>
            <ExternalNewsSection items={statsToFeedItems(mostVisited)} title="Most Visited" accent="#1D4ED8" />
          </ScrollReveal>
        )}

        {mostViral.length > 0 && (
          <ScrollReveal>
            <ExternalNewsSection items={statsToFeedItems(mostViral)} title="Most Viral" accent="#9333EA" />
          </ScrollReveal>
        )}

        <ScrollReveal>
          <HoroscopeTeaser />
        </ScrollReveal>

        {/* Category blocks + Editorials — our own curated/editorial content.
            Always shown when they have articles, regardless of whether the
            external feed is also running. */}
        {categoryBlocks.map((block) =>
          block && block.items.length > 0 ? (
            <ScrollReveal key={block.section.sectionKey}>
              <SectionHeading
                title={block.items[0].categoryNameEn ?? block.section.title}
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

        {editorials.length > 0 && (
          <ScrollReveal>
            <SectionHeading title="Editorials" accent="#9333EA" />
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
