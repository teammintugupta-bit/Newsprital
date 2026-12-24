import Link from "next/link";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { ImageFallbackCover } from "@/components/public/image-fallback";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { HeroAreaProps } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Live Bulletin" — a bold, breaking-news-studio treatment: a big lead tile
 * with a pulsing "LIVE" badge and an oversized uppercase headline, paired
 * with a tight, bar-accented "Top Headlines" rail. Deliberately punchier and
 * more urgent-feeling than Magazine Editorial — no calm bottom row, just the
 * lead and the rail. */
export function HeroAreaBulletin(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const lead = nativeHeroArticles[0];
  const rail = latest.filter((a) => a.slug !== lead.slug).slice(0, 6);

  return (
    <ScrollReveal>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Link
          href={`/article/${lead.slug}`}
          className="group relative block lg:col-span-2 rounded-2xl overflow-hidden bg-ink-950 aspect-[16/10] sm:aspect-[21/9]"
        >
          {lead.featuredImageUrl ? (
            <img
              src={lead.featuredImageUrl}
              alt={lead.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <ImageFallbackCover iconName={lead.categoryIcon} color={lead.categoryColor} iconClassName="w-16 h-16" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
          <span className="absolute top-4 left-4 flex items-center gap-1.5 bg-brand-600 text-white text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
            </span>
            Live
          </span>
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: lead.categoryColor ?? "#f59e0b" }}>
              {lead.categoryNameEn}
            </span>
            <h2 className="font-display font-bold uppercase text-white text-xl sm:text-3xl leading-tight line-clamp-3 mt-1">
              {lead.title}
            </h2>
          </div>
        </Link>

        {rail.length > 0 && (
          <div className="flex flex-col">
            <h3 className="font-display font-bold text-xs uppercase tracking-wide text-brand-600 mb-2">
              Top Headlines
            </h3>
            <div className="flex-1 flex flex-col gap-0.5">
              {rail.map((a) => (
                <Link
                  key={a.slug}
                  href={`/article/${a.slug}`}
                  className="group block border-l-4 pl-3 py-2 hover:bg-ink-50 dark:hover:bg-ink-900/60 transition-colors"
                  style={{ borderColor: a.categoryColor ?? "#B91C1C" }}
                >
                  <h4 className="font-display font-semibold text-sm leading-snug text-ink-900 dark:text-ink-50 group-hover:text-brand-600 transition-colors line-clamp-2">
                    {a.title}
                  </h4>
                  <span className="text-[11px] text-ink-400 mt-0.5 block">{formatRelativeHindi(a.publishedAt)}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}
