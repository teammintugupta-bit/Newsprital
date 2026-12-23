import { HeroSlider } from "@/components/public/hero-slider";
import { ExternalHeroSlider } from "@/components/public/external-hero-slider";
import { ArticleCard } from "@/components/public/article-card";
import { SectionHeading } from "@/components/public/section-heading";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import type { HeroAreaProps } from "./types";

/** "Classic Grid" — the original homepage top, unchanged: hero slider (or
 * the external-feed fallback) followed by a plain 4-column grid of the
 * latest native articles. Kept byte-for-byte equivalent to what the site
 * already showed before layout styles existed, so picking this style is a
 * zero-risk no-op. */
export function HeroAreaClassic({ nativeHeroArticles, latest, useExternalFeed, heroItems }: HeroAreaProps) {
  return (
    <>
      <ScrollReveal>
        {nativeHeroArticles.length > 0 ? (
          <HeroSlider articles={nativeHeroArticles} />
        ) : useExternalFeed ? (
          <ExternalHeroSlider items={heroItems} />
        ) : null}
      </ScrollReveal>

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
    </>
  );
}
