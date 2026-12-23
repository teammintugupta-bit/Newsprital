import Link from "next/link";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { cn } from "@/lib/utils/cn";
import { hasRealPhoto } from "@/lib/utils/image";
import type { HeroAreaProps, HomeArticle } from "./types";
import { HeroAreaClassic } from "./hero-area-classic";

/** "Visual-Heavy Masonry" — a dark, image-forward tiled grid: one large
 * hero tile, one wide tile, then a dense grid of smaller tiles. Every tile
 * links straight to the real article; nothing here is decorative-only. */
export function HeroAreaVisual(props: HeroAreaProps) {
  const { nativeHeroArticles, latest } = props;

  if (nativeHeroArticles.length === 0) return <HeroAreaClassic {...props} />;

  const lead = nativeHeroArticles[0];
  const rest = latest.filter((a) => a.slug !== lead.slug && hasRealPhoto(a.featuredImageUrl));
  const wide = rest[0];
  const tiles = rest.slice(1, 9);

  return (
    <ScrollReveal>
      <div className="rounded-2xl overflow-hidden bg-ink-950 p-2 sm:p-3">
        <div
          className="grid grid-cols-2 sm:grid-cols-4 auto-rows-[130px] sm:auto-rows-[160px] gap-2"
          style={{ gridAutoFlow: "dense" }}
        >
          <MasonryTile article={lead} className="col-span-2 row-span-2" />
          {wide && <MasonryTile article={wide} className="col-span-2 row-span-1" />}
          {tiles.map((a) => (
            <MasonryTile key={a.slug} article={a} className="col-span-1 row-span-1" />
          ))}
        </div>
      </div>
    </ScrollReveal>
  );
}

function MasonryTile({ article, className }: { article: HomeArticle; className?: string }) {
  return (
    <Link
      href={`/article/${article.slug}`}
      className={cn("group relative block overflow-hidden rounded-lg bg-ink-800", className)}
    >
      <img
        src={article.featuredImageUrl!}
        alt={article.title}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-4">
        <span
          className="text-[10px] sm:text-xs font-bold uppercase tracking-wide"
          style={{ color: article.categoryColor ?? "#f59e0b" }}
        >
          {article.categoryNameEn}
        </span>
        <h3 className="font-display font-bold text-white text-xs sm:text-base leading-snug line-clamp-2 sm:line-clamp-3 mt-1">
          {article.title}
        </h3>
      </div>
    </Link>
  );
}
