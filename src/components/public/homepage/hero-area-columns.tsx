import Link from "next/link";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { HeroAreaProps } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Broadsheet Columns" — a serious, text-first broadsheet front page: a
 * ruled masthead-style lead story, then the rest of the headlines flowing
 * through newspaper-style columns (serif type, minimal imagery, a thin rule
 * between each item). The calmest, most text-dense of all the layouts. */
export function HeroAreaColumns(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const lead = nativeHeroArticles[0];
  const rest = latest.filter((a) => a.slug !== lead.slug);

  // A classic broadsheet serif, applied once here (rather than per element)
  // so it's never dependent on the site's Devanagari-oriented `font-serif-hi`
  // variable — that one has no real Latin coverage and falls back to a thin,
  // washed-out generic serif for this English-only homepage.
  return (
    <ScrollReveal>
      <div
        className="max-w-5xl mx-auto border-t-4 border-ink-900 dark:border-ink-50 pt-5"
        style={{ fontFamily: "Georgia, Cambria, 'Times New Roman', Times, serif" }}
      >
        <Link href={`/article/${lead.slug}`} className="group block mb-6 pb-6 border-b border-ink-200 dark:border-ink-800">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            <div className="md:col-span-2">
              <span className="text-xs font-bold uppercase tracking-widest" style={{ color: lead.categoryColor ?? "#B91C1C" }}>
                {lead.categoryNameEn}
              </span>
              <h2 className="font-bold text-2xl sm:text-3xl leading-tight mt-2 mb-2 text-ink-900 dark:text-white group-hover:underline decoration-2">
                {lead.title}
              </h2>
              {lead.excerpt && <p className="text-ink-500 dark:text-ink-400 line-clamp-2">{lead.excerpt}</p>}
              <span className="text-xs text-ink-400 mt-2 block">{formatRelativeHindi(lead.publishedAt)}</span>
            </div>
            {lead.featuredImageUrl && (
              <div className="relative w-full aspect-[4/3] bg-ink-100 dark:bg-ink-800 overflow-hidden">
                <img src={lead.featuredImageUrl} alt={lead.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              </div>
            )}
          </div>
        </Link>

        {rest.length > 0 && (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-8">
            {rest.map((a) => (
              <Link
                key={a.slug}
                href={`/article/${a.slug}`}
                className="group block break-inside-avoid border-b border-ink-100 dark:border-ink-800 py-4"
              >
                <span className="text-[11px] font-bold uppercase tracking-widest text-ink-400 dark:text-ink-500">
                  {a.categoryNameEn}
                </span>
                <h3 className="font-semibold text-base leading-snug mt-1 text-ink-900 dark:text-ink-50 group-hover:underline">
                  {a.title}
                </h3>
                <span className="text-[11px] text-ink-400 mt-1 block">{formatRelativeHindi(a.publishedAt)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ScrollReveal>
  );
}
