import Link from "next/link";
import { Play } from "lucide-react";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { ImageFallbackCover } from "@/components/public/image-fallback";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { HeroAreaProps, HomeArticle } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Watch & Read" — a video-forward treatment: a large lead tile with a
 * play-button affordance and a "Watch" badge, then a horizontally
 * scrollable reel of smaller play-button tiles for the rest. There's no
 * real video backend behind this — it's purely a visual framing of the same
 * articles, styled the way a video-led homepage presents stories. */
export function HeroAreaVideo(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const lead = nativeHeroArticles[0];
  const reel = latest.filter((a) => a.slug !== lead.slug);

  return (
    <ScrollReveal>
      <Link
        href={`/article/${lead.slug}`}
        className="group relative block rounded-2xl overflow-hidden bg-ink-950 aspect-[16/9] sm:aspect-[21/9]"
      >
        {lead.featuredImageUrl ? (
          <img
            src={lead.featuredImageUrl}
            alt={lead.title}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <ImageFallbackCover iconName={lead.categoryIcon} color={lead.categoryColor} iconClassName="w-16 h-16" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/40" />
        <span className="absolute top-4 left-4 flex items-center gap-1.5 bg-brand-600 text-white text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded">
          <Play className="w-3 h-3 fill-current" /> Watch
        </span>
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-white/15 backdrop-blur-sm border border-white/40 group-hover:bg-white/25 transition-colors">
            <Play className="w-6 h-6 sm:w-8 sm:h-8 text-white fill-white ml-1" />
          </span>
        </span>
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
          <span className="text-xs font-bold uppercase tracking-wide" style={{ color: lead.categoryColor ?? "#f59e0b" }}>
            {lead.categoryNameEn}
          </span>
          <h2 className="font-display font-bold text-white text-lg sm:text-2xl leading-tight line-clamp-2 mt-1">
            {lead.title}
          </h2>
        </div>
      </Link>

      {reel.length > 0 && (
        <div className="flex gap-4 mt-5 overflow-x-auto pb-2 -mx-1 px-1">
          {reel.map((a) => (
            <ReelTile key={a.slug} article={a} />
          ))}
        </div>
      )}
    </ScrollReveal>
  );
}

function ReelTile({ article }: { article: HomeArticle }) {
  return (
    <Link href={`/article/${article.slug}`} className="group shrink-0 w-40 sm:w-52">
      <span className="relative block w-full aspect-video rounded-lg overflow-hidden bg-ink-100 dark:bg-ink-800">
        {article.featuredImageUrl ? (
          <img src={article.featuredImageUrl} alt={article.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        ) : (
          <ImageFallbackCover iconName={article.categoryIcon} color={article.categoryColor} iconClassName="w-8 h-8" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/20">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white/80">
            <Play className="w-3.5 h-3.5 text-ink-900 fill-ink-900 ml-0.5" />
          </span>
        </span>
      </span>
      <h4 className="font-display font-semibold text-xs sm:text-sm leading-snug text-ink-900 dark:text-ink-50 group-hover:text-brand-600 transition-colors line-clamp-2 mt-2">
        {article.title}
      </h4>
      <span className="text-[11px] text-ink-400 mt-0.5 block">{formatRelativeHindi(article.publishedAt)}</span>
    </Link>
  );
}
