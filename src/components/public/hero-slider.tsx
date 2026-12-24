"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { cn } from "@/lib/utils/cn";
import { formatRelativeHindi } from "@/lib/utils/format";
import type { ArticleCardData } from "./article-card";
import { ImageFallbackCover } from "./image-fallback";

export function HeroSlider({ articles }: { articles: (ArticleCardData & { slug: string })[] }) {
  const [active, setActive] = useState(0);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (articles.length <= 1) return;
    const timer = setInterval(() => {
      setActive((p) => (p + 1) % articles.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [articles.length]);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slideRefs.current.forEach((el, i) => {
      if (!el) return;
      if (i === active) {
        gsap.to(el, { opacity: 1, duration: prefersReduced ? 0 : 0.6, ease: "power2.out" });
        gsap.fromTo(
          el,
          { scale: 1.06 },
          { scale: 1, duration: prefersReduced ? 0 : 6, ease: "none" }
        );
      } else {
        gsap.to(el, { opacity: 0, duration: prefersReduced ? 0 : 0.5 });
      }
    });
    const textEl = textRefs.current[active];
    if (textEl) {
      gsap.fromTo(
        textEl.children,
        { y: prefersReduced ? 0 : 24, opacity: 0 },
        { y: 0, opacity: 1, duration: prefersReduced ? 0 : 0.6, stagger: 0.08, ease: "power3.out" }
      );
    }
  }, [active]);

  if (articles.length === 0) return null;

  return (
    <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden bg-ink-900">
      {articles.map((a, i) => (
        <div
          key={a.slug}
          ref={(el) => {
            slideRefs.current[i] = el;
          }}
          className="absolute inset-0"
          style={{ opacity: i === active ? 1 : 0 }}
        >
          {a.featuredImageUrl ? (
            <img
              src={a.featuredImageUrl}
              alt={a.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <ImageFallbackCover
              iconName={a.categoryIcon}
              color={a.categoryColor}
              iconClassName="w-20 h-20"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        </div>
      ))}

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
        <div ref={(el) => { textRefs.current[active] = el; }}>
          <span
            className="inline-block mb-3 text-xs font-bold tracking-wide uppercase px-3 py-1 rounded-full text-white"
            style={{ backgroundColor: articles[active].categoryColor ?? "#B91C1C" }}
          >
            {articles[active].categoryNameEn}
          </span>
          <Link href={`/article/${articles[active].slug}`}>
            <h2 className="font-display font-bold text-white text-xl sm:text-2xl md:text-4xl leading-tight max-w-3xl line-clamp-2 sm:line-clamp-3 hover:underline decoration-brand-400">
              {articles[active].title}
            </h2>
          </Link>
          {articles[active].excerpt && (
            <p className="mt-3 text-ink-200 max-w-2xl hidden md:block line-clamp-2">
              {articles[active].excerpt}
            </p>
          )}
          <p className="mt-3 text-ink-300 text-sm">{formatRelativeHindi(articles[active].publishedAt)}</p>
        </div>
      </div>

      <div className="absolute bottom-4 right-6 flex gap-2">
        {articles.map((_, i) => (
          <button
            key={i}
            aria-label={`Slide ${i + 1}`}
            onClick={() => setActive(i)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === active ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70"
            )}
          />
        ))}
      </div>
    </div>
  );
}
