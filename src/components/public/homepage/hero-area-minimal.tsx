import Link from "next/link";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { HeroAreaProps } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Minimal Clean" — mostly whitespace, a thin-divided, text-first headline
 * list. Only the lead story gets a (modest) image; everything else is a
 * calm, newspaper-style list so it never feels cluttered. */
export function HeroAreaMinimal(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const lead = nativeHeroArticles[0];
  const rest = latest.filter((a) => a.slug !== lead.slug);

  return (
    <ScrollReveal>
      <div className="max-w-3xl mx-auto">
        <Link href={`/article/${lead.slug}`} className="group block mb-8">
          <span className="text-xs font-bold uppercase tracking-wide" style={{ color: lead.categoryColor ?? "#B91C1C" }}>
            {lead.categoryNameEn}
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl leading-tight mt-2 mb-3 text-ink-900 dark:text-white group-hover:text-brand-600 transition-colors line-clamp-3">
            {lead.title}
          </h2>
          {lead.excerpt && (
            <p className="text-ink-500 dark:text-ink-400 mb-4 line-clamp-2 max-w-2xl">{lead.excerpt}</p>
          )}
          {lead.featuredImageUrl && (
            <div className="relative w-full aspect-[21/9] rounded-lg overflow-hidden bg-ink-100 dark:bg-ink-800">
              <img
                src={lead.featuredImageUrl}
                alt={lead.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          )}
        </Link>

        {rest.length > 0 && (
          <div className="divide-y divide-ink-100 dark:divide-ink-800">
            {rest.map((a) => (
              <Link key={a.slug} href={`/article/${a.slug}`} className="group flex items-baseline gap-3 sm:gap-4 py-4">
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-ink-400 dark:text-ink-500 w-16 sm:w-24 shrink-0">
                  {a.categoryNameEn}
                </span>
                <h3 className="flex-1 font-display font-semibold text-sm sm:text-base leading-snug text-ink-900 dark:text-ink-50 group-hover:text-brand-600 transition-colors">
                  {a.title}
                </h3>
                <span className="hidden sm:inline text-xs text-ink-300 dark:text-ink-600 shrink-0">
                  {formatRelativeHindi(a.publishedAt)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}
