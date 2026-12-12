"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils/cn";
import { formatRelativeHindi } from "@/lib/utils/format";
import { TrackedExternalLink } from "@/components/public/tracked-link";
import type { ExternalNewsItem } from "@/lib/external-news";

// Same visual treatment as HeroSlider, but for real syndicated articles:
// outbound links (new tab) and a source-name badge instead of a category
// badge, since this content isn't ours.
export function ExternalHeroSlider({ items }: { items: ExternalNewsItem[] }) {
  const [active, setActive] = useState(0);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setActive((p) => (p + 1) % items.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [items.length]);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slideRefs.current.forEach((el, i) => {
      if (!el) return;
      if (i === active) {
        gsap.to(el, { opacity: 1, duration: prefersReduced ? 0 : 0.6, ease: "power2.out" });
        gsap.fromTo(el, { scale: 1.06 }, { scale: 1, duration: prefersReduced ? 0 : 6, ease: "none" });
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

  if (items.length === 0) return null;
  const current = items[active];

  return (
    <div className="relative w-full aspect-[16/8] md:aspect-[21/9] rounded-2xl overflow-hidden bg-ink-900">
      {items.map((item, i) => (
        <div
          key={item.id}
          ref={(el) => {
            slideRefs.current[i] = el;
          }}
          className="absolute inset-0"
          style={{ opacity: i === active ? 1 : 0 }}
        >
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(135deg, #B91C1Caa, #121215)" }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        </div>
      ))}

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
        <div ref={(el) => { textRefs.current[active] = el; }}>
          <span className="inline-block mb-3 text-xs font-bold tracking-wide uppercase px-3 py-1 rounded-full text-white bg-brand-600">
            {current.sourceName}
          </span>
          <TrackedExternalLink
            href={current.link}
            title={current.title}
            sourceName={current.sourceName}
            imageUrl={current.imageUrl}
          >
            <h2 className="font-display font-bold text-white text-2xl md:text-4xl leading-tight max-w-3xl hover:underline decoration-brand-400">
              {current.title}
            </h2>
          </TrackedExternalLink>
          {current.description && (
            <p className="mt-3 text-ink-200 max-w-2xl hidden md:block line-clamp-2">
              {current.description}
            </p>
          )}
          {current.pubDate && (
            <p className="mt-3 text-ink-300 text-sm">{formatRelativeHindi(current.pubDate)}</p>
          )}
        </div>
      </div>

      <div className="absolute bottom-4 right-6 flex gap-2">
        {items.map((_, i) => (
          <button
            key={i}
            aria-label={`स्लाइड ${i + 1}`}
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
