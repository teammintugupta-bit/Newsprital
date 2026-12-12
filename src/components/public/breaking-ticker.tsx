"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import Link from "next/link";
import { TrackedExternalLink } from "@/components/public/tracked-link";

type Item = { href: string; title: string };

function isExternal(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

export function BreakingTicker({ items }: { items: Item[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const distance = track.scrollWidth / 2;
      const tween = gsap.to(track, {
        x: -distance,
        duration: Math.max(20, distance / 40),
        ease: "none",
        repeat: -1,
      });
      track.addEventListener("mouseenter", () => tween.pause());
      track.addEventListener("mouseleave", () => tween.resume());
      return () => tween.kill();
    }, track);

    return () => ctx.revert();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <div className="bg-brand-600 text-white overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-stretch">
        <div className="shrink-0 bg-brand-800 px-4 py-2 flex items-center gap-2 font-display font-bold text-sm tracking-wide z-10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
          </span>
          ब्रेकिंग न्यूज़
        </div>
        <div className="flex-1 overflow-hidden py-2">
          <div ref={trackRef} className="ticker-track gap-10 px-6">
            {[...items, ...items].map((item, i) =>
              isExternal(item.href) ? (
                <TrackedExternalLink
                  key={`${item.href}-${i}`}
                  href={item.href}
                  title={item.title}
                  className="text-sm font-medium hover:underline whitespace-nowrap"
                >
                  {item.title}
                </TrackedExternalLink>
              ) : (
                <Link
                  key={`${item.href}-${i}`}
                  href={item.href}
                  className="text-sm font-medium hover:underline whitespace-nowrap"
                >
                  {item.title}
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
