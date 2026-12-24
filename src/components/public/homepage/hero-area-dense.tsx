import Link from "next/link";
import { ArticleCard } from "@/components/public/article-card";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { ImageFallbackCover } from "@/components/public/image-fallback";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { HeroAreaProps, HomeArticle } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Dense Digest" — a packed, link-heavy top: one lead card, a few quick-pick
 * headlines beside it, then a dense wall of small thumbnail+headline tiles
 * underneath. Favors cramming in as many distinct stories as possible over
 * big photography — a much busier, more scannable alternative to the airy
 * layouts. */
export function HeroAreaDense(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const lead = nativeHeroArticles[0];
  const rest = latest.filter((a) => a.slug !== lead.slug);
  const quickPicks = rest.slice(0, 3);
  const tiles = rest.slice(3);

  return (
    <ScrollReveal>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <ArticleCard article={lead} size="lg" className="h-full" />
        </div>
        {quickPicks.length > 0 && (
          <div className="flex flex-col divide-y divide-ink-100 dark:divide-ink-800 border-t border-b border-ink-100 dark:border-ink-800 lg:border-t-0">
            <h3 className="font-display font-bold text-xs uppercase tracking-wide text-ink-400 dark:text-ink-500 py-2">
              Quick Picks
            </h3>
            {quickPicks.map((a) => (
              <Link key={a.slug} href={`/article/${a.slug}`} className="group block py-3">
                <h4 className="font-display font-semibold text-sm leading-snug text-ink-900 dark:text-ink-50 group-hover:text-brand-600 transition-colors line-clamp-2">
                  {a.title}
                </h4>
                <span className="text-[11px] text-ink-400 mt-1 block">{formatRelativeHindi(a.publishedAt)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {tiles.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5">
          {tiles.map((a) => (
            <DenseTile key={a.slug} article={a} />
          ))}
        </div>
      )}
    </ScrollReveal>
  );
}

function DenseTile({ article }: { article: HomeArticle }) {
  return (
    <Link href={`/article/${article.slug}`} className="group flex gap-2 items-start">
      <span className="relative w-14 h-14 shrink-0 rounded-md overflow-hidden bg-ink-100 dark:bg-ink-800">
        {article.featuredImageUrl ? (
          <img src={article.featuredImageUrl} alt={article.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <ImageFallbackCover iconName={article.categoryIcon} color={article.categoryColor} iconClassName="w-5 h-5" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-wide" style={{ color: article.categoryColor ?? "#B91C1C" }}>
          {article.categoryNameEn}
        </span>
        <span className="block font-display font-semibold text-xs leading-snug text-ink-900 dark:text-ink-50 group-hover:text-brand-600 transition-colors line-clamp-3 mt-0.5">
          {article.title}
        </span>
      </span>
    </Link>
  );
}
