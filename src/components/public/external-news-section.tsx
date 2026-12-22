"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { SectionHeading } from "@/components/public/section-heading";
import { TrackedExternalLink } from "@/components/public/tracked-link";
import { ImageFallbackCover } from "@/components/public/image-fallback";
import type { ExternalNewsItem } from "@/lib/external-news";

function timeAgo(pubDate: string | null) {
  if (!pubDate) return "";
  const diffMs = Date.now() - new Date(pubDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function ExternalNewsSection({
  items,
  title = "Latest Updates from India and the World",
  accent = "#0E7490",
  href,
}: {
  items: ExternalNewsItem[];
  title?: string;
  accent?: string;
  href?: string;
}) {
  if (items.length === 0) return null;

  return (
    <section>
      {title && <SectionHeading title={title} accent={accent} href={href} />}
      <p className={`text-xs text-ink-400 dark:text-ink-500 mb-5 ${title ? "-mt-3" : ""}`}>
        This section is pulled automatically from various external news sources — visit the source for the full story.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((item) => (
          <ExternalNewsCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

function ExternalNewsCard({ item }: { item: ExternalNewsItem }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = item.imageUrl && !imgFailed;

  return (
    <TrackedExternalLink
      href={item.link}
      title={item.title}
      sourceName={item.sourceName}
      imageUrl={item.imageUrl}
      className="group block rounded-xl overflow-hidden border border-ink-100 dark:border-ink-800 bg-white dark:bg-ink-900 hover:shadow-lg transition-shadow"
    >
      <div className="relative aspect-video bg-ink-100 dark:bg-ink-800 overflow-hidden">
        {showImage ? (
          // External, third-party image — rendered directly from the
          // source's own URL (not copied into our repo/site).
          <img
            src={item.imageUrl!}
            alt=""
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <ImageFallbackCover color="#0E7490" />
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between text-xs text-brand-600 font-semibold mb-2">
          <span className="truncate">{item.sourceName}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2 opacity-60" />
        </div>
        <h3 className="font-display font-bold text-sm leading-snug line-clamp-3 text-ink-900 dark:text-white">
          {item.title}
        </h3>
        {item.pubDate && <div className="text-xs text-ink-400 mt-2">{timeAgo(item.pubDate)}</div>}
      </div>
    </TrackedExternalLink>
  );
}
