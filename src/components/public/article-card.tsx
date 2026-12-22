import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { formatRelativeHindi, formatViews, readingTimeLabel } from "@/lib/utils/format";
import { Eye, Clock, Flame } from "lucide-react";
import { ImageFallbackCover } from "./image-fallback";

export type ArticleCardData = {
  slug: string;
  title: string;
  excerpt?: string | null;
  publishedAt?: Date | string | null;
  readingTimeMinutes?: number | null;
  viewsCount?: number | null;
  categoryNameEn?: string | null;
  categorySlug?: string | null;
  categoryColor?: string | null;
  categoryIcon?: string | null;
  isBreaking?: boolean | null;
  isTrending?: boolean | null;
  featuredImageUrl?: string | null;
};

export function ArticleCard({
  article,
  size = "md",
  className,
}: {
  article: ArticleCardData;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group news-card relative flex flex-col rounded-xl border border-ink-100 bg-white overflow-hidden",
        "transition-all duration-300 hover:shadow-xl hover:shadow-ink-900/5 hover:-translate-y-1",
        "dark:bg-ink-900 dark:border-ink-800",
        className
      )}
    >
      <Link href={`/article/${article.slug}`} className="flex flex-col h-full">
        <div
          className={cn(
            "relative w-full overflow-hidden bg-ink-100 dark:bg-ink-800",
            size === "lg" ? "aspect-[16/9]" : size === "sm" ? "aspect-[4/3]" : "aspect-[16/10]"
          )}
        >
          {article.featuredImageUrl ? (
            <img
              src={article.featuredImageUrl}
              alt={article.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <ImageFallbackCover
              iconName={article.categoryIcon}
              color={article.categoryColor}
              className="absolute inset-0 flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
              iconClassName={size === "sm" ? "w-8 h-8" : "w-12 h-12"}
            />
          )}
          {article.isBreaking && (
            <span className="absolute top-2 right-2 bg-brand-600 text-white text-xs font-bold px-2 py-0.5 rounded">
              ब्रेकिंग
            </span>
          )}
        </div>
        <div className="flex-1 flex flex-col p-4 gap-2">
          <span
            className="text-xs font-bold tracking-wide uppercase"
            style={{ color: article.categoryColor ?? "#B91C1C" }}
          >
            {article.categoryNameEn}
          </span>
          <h3
            className={cn(
              "font-display font-semibold text-ink-900 dark:text-ink-50 leading-snug line-clamp-3 group-hover:text-brand-600 transition-colors",
              size === "lg" ? "text-xl" : size === "sm" ? "text-sm" : "text-base"
            )}
          >
            {article.title}
          </h3>
          {article.excerpt && size !== "sm" && (
            <p className="text-sm text-ink-500 dark:text-ink-400 line-clamp-2">{article.excerpt}</p>
          )}
          <div className="mt-auto pt-2 flex items-center gap-3 text-xs text-ink-400">
            <span>{formatRelativeHindi(article.publishedAt)}</span>
            {article.readingTimeMinutes && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {readingTimeLabel(article.readingTimeMinutes)}
              </span>
            )}
            {!!article.viewsCount && (
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" /> {formatViews(article.viewsCount)}
              </span>
            )}
            {article.isTrending && (
              <span className="flex items-center gap-1 text-brand-600">
                <Flame className="w-3 h-3" />
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
