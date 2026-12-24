import Link from "next/link";
import { ArticleCard } from "@/components/public/article-card";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { ImageFallbackCover } from "@/components/public/image-fallback";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { HeroAreaProps, HomeArticle } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Split Spotlight" — two co-equal lead stories side by side instead of one
 * dominant hero, for sites that want to feature two top stories at once
 * (e.g. a big national story next to a big local one). A row of smaller
 * cards follows underneath, same as every other layout. */
export function HeroAreaSplit(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const [first, second] = nativeHeroArticles;
  const leads = second ? [first, second] : [first];
  const rest = latest.filter((a) => a.slug !== first.slug && a.slug !== second?.slug).slice(0, 4);

  return (
    <ScrollReveal>
      <div className={leads.length === 2 ? "grid grid-cols-1 md:grid-cols-2 gap-5" : ""}>
        {leads.map((a) => (
          <SpotlightTile key={a.slug} article={a} />
        ))}
      </div>

      {rest.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          {rest.map((a) => (
            <ArticleCard key={a.slug} article={a} size="sm" />
          ))}
        </div>
      )}
    </ScrollReveal>
  );
}

function SpotlightTile({ article }: { article: HomeArticle }) {
  return (
    <Link href={`/article/${article.slug}`} className="group relative block rounded-2xl overflow-hidden bg-ink-900 aspect-[4/3] sm:aspect-[16/10]">
      {article.featuredImageUrl ? (
        <img
          src={article.featuredImageUrl}
          alt={article.title}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <ImageFallbackCover iconName={article.categoryIcon} color={article.categoryColor} iconClassName="w-16 h-16" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <span
          className="inline-block mb-2 text-xs font-bold tracking-wide uppercase px-2.5 py-1 rounded-full text-white"
          style={{ backgroundColor: article.categoryColor ?? "#B91C1C" }}
        >
          {article.categoryNameEn}
        </span>
        <h2 className="font-display font-bold text-white text-lg sm:text-2xl leading-tight line-clamp-2 sm:line-clamp-3 group-hover:underline decoration-brand-400">
          {article.title}
        </h2>
        <p className="mt-2 text-ink-300 text-xs sm:text-sm">{formatRelativeHindi(article.publishedAt)}</p>
      </div>
    </Link>
  );
}
