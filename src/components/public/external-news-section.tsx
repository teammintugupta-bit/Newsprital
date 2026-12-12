"use client";

import { ExternalLink } from "lucide-react";
import { SectionHeading } from "@/components/public/section-heading";
import { TrackedExternalLink } from "@/components/public/tracked-link";
import type { ExternalNewsItem } from "@/lib/external-news";

function timeAgo(pubDate: string | null) {
  if (!pubDate) return "";
  const diffMs = Date.now() - new Date(pubDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "अभी";
  if (mins < 60) return `${mins} मिनट पहले`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} घंटे पहले`;
  return `${Math.floor(hours / 24)} दिन पहले`;
}

export function ExternalNewsSection({
  items,
  title = "देश-दुनिया से ताज़ा अपडेट",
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
        यह अनुभाग विभिन्न बाहरी समाचार स्रोतों से स्वतः लिया गया है — पूरी खबर के लिए स्रोत पर जाएँ।
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((item) => (
          <TrackedExternalLink
            key={item.id}
            href={item.link}
            title={item.title}
            sourceName={item.sourceName}
            imageUrl={item.imageUrl}
            className="group block rounded-xl overflow-hidden border border-ink-100 dark:border-ink-800 bg-white dark:bg-ink-900 hover:shadow-lg transition-shadow"
          >
            <div className="relative aspect-video bg-ink-100 dark:bg-ink-800 overflow-hidden">
              {item.imageUrl ? (
                // External, third-party image — rendered directly from the
                // source's own URL (not copied into our repo/site).
                <img
                  src={item.imageUrl}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-ink-300 dark:text-ink-600 text-xs">
                  कोई छवि उपलब्ध नहीं
                </div>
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
              {item.pubDate && (
                <div className="text-xs text-ink-400 mt-2">{timeAgo(item.pubDate)}</div>
              )}
            </div>
          </TrackedExternalLink>
        ))}
      </div>
    </section>
  );
}
