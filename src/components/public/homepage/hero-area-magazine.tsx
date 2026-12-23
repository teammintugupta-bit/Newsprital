import Link from "next/link";
import { ArticleCard } from "@/components/public/article-card";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { HeroAreaProps } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Magazine Editorial" — one dominant lead story, a compact "More Stories"
 * list beside it, and a row of smaller cards underneath. Same underlying
 * articles as Classic Grid (the native "latest" pool), just a different
 * arrangement of them. */
export function HeroAreaMagazine(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  // No native hero candidate yet (empty/very new catalog) — fall back to
  // the same safe external-feed treatment every layout uses in that case,
  // rather than inventing a magazine arrangement for data that doesn't
  // exist yet.
  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const lead = nativeHeroArticles[0];
  const rest = latest.filter((a) => a.slug !== lead.slug);
  const aside = rest.slice(0, 4);
  const bottomRow = rest.slice(4, 8);

  return (
    <ScrollReveal>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2">
          <ArticleCard article={lead} size="lg" className="h-full" />
        </div>

        {aside.length > 0 && (
          <div className="flex flex-col">
            <h3 className="font-display font-bold text-xs uppercase tracking-wide text-ink-400 dark:text-ink-500 mb-1">
              More Stories
            </h3>
            <div className="flex-1 divide-y divide-ink-100 dark:divide-ink-800">
              {aside.map((a) => (
                <Link key={a.slug} href={`/article/${a.slug}`} className="group block py-3">
                  <span
                    className="text-[11px] font-bold uppercase tracking-wide"
                    style={{ color: a.categoryColor ?? "#B91C1C" }}
                  >
                    {a.categoryNameEn}
                  </span>
                  <h4 className="font-display font-semibold text-sm leading-snug mt-1 text-ink-900 dark:text-ink-50 group-hover:text-brand-600 transition-colors line-clamp-2">
                    {a.title}
                  </h4>
                  <span className="text-xs text-ink-400 mt-1 block">{formatRelativeHindi(a.publishedAt)}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {bottomRow.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          {bottomRow.map((a) => (
            <ArticleCard key={a.slug} article={a} size="sm" />
          ))}
        </div>
      )}
    </ScrollReveal>
  );
}
