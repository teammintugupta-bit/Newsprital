import Link from "next/link";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { ImageFallbackCover } from "@/components/public/image-fallback";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { HeroAreaProps } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Ranked List" — a dense, numbered "Top Stories" countdown instead of a
 * big hero image. Good for readers who want to scan headlines fast; the
 * only layout that doesn't lead with a large photo. */
export function HeroAreaRanked(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const lead = nativeHeroArticles[0];
  const rest = latest.filter((a) => a.slug !== lead.slug).slice(0, 9);
  const ranked = [lead, ...rest];

  return (
    <ScrollReveal>
      <div className="max-w-3xl mx-auto divide-y divide-ink-100 dark:divide-ink-800 border-y border-ink-100 dark:border-ink-800">
        {ranked.map((a, i) => (
          <Link
            key={a.slug}
            href={`/article/${a.slug}`}
            className="group flex items-center gap-3 sm:gap-5 py-4"
          >
            <span className="font-display font-bold text-3xl sm:text-4xl text-ink-100 dark:text-ink-800 w-9 sm:w-12 text-center shrink-0 tabular-nums">
              {i + 1}
            </span>
            <span className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden bg-ink-100 dark:bg-ink-800">
              {a.featuredImageUrl ? (
                <img
                  src={a.featuredImageUrl}
                  alt={a.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <ImageFallbackCover iconName={a.categoryIcon} color={a.categoryColor} iconClassName="w-7 h-7" />
              )}
            </span>
            <span className="flex-1 min-w-0">
              <span
                className="block text-[11px] font-bold uppercase tracking-wide"
                style={{ color: a.categoryColor ?? "#B91C1C" }}
              >
                {a.categoryNameEn}
              </span>
              <span className="block font-display font-semibold text-sm sm:text-base leading-snug text-ink-900 dark:text-ink-50 group-hover:text-brand-600 transition-colors line-clamp-2 mt-0.5">
                {a.title}
              </span>
            </span>
            <span className="hidden sm:block text-xs text-ink-300 dark:text-ink-600 shrink-0">
              {formatRelativeHindi(a.publishedAt)}
            </span>
          </Link>
        ))}
      </div>
    </ScrollReveal>
  );
}
