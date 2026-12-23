"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { MetalPrices } from "@/lib/data/metals";

function formatInr(n: number) {
  return Math.round(n).toLocaleString("en-IN");
}

export function MetalTicker({ prices }: { prices: MetalPrices | null }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const items = prices
    ? [
        `24K Gold: ₹${formatInr(prices.gold[24].per10gWithCharges)} / 10g`,
        `22K Gold: ₹${formatInr(prices.gold[22].per10gWithCharges)} / 10g`,
        `18K Gold: ₹${formatInr(prices.gold[18].per10gWithCharges)} / 10g`,
        `16K Gold: ₹${formatInr(prices.gold[16].per10gWithCharges)} / 10g`,
        `Silver: ₹${formatInr(prices.silverPerKg)} / kg`,
      ]
    : [];

  useEffect(() => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const distance = track.scrollWidth / 2;
      const tween = gsap.to(track, {
        x: -distance,
        duration: Math.max(20, distance / 30),
        ease: "none",
        repeat: -1,
      });
      track.addEventListener("mouseenter", () => tween.pause());
      track.addEventListener("mouseleave", () => tween.resume());
      return () => tween.kill();
    }, track);

    return () => ctx.revert();
  }, [items.length]);

  if (!prices) return null;

  return (
    <div className="bg-ink-950 text-ink-200 border-b border-ink-800 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-stretch">
        <div className="shrink-0 bg-ink-900 px-3 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-400 z-10">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Gold-Silver Rate
        </div>
        <div className="flex-1 overflow-hidden py-1.5">
          <div ref={trackRef} className="ticker-track gap-8 px-5">
            {[...items, ...items].map((label, i) => (
              <span key={i} className="text-xs font-medium whitespace-nowrap">
                {label}
              </span>
            ))}
          </div>
        </div>
        <div className="hidden md:flex shrink-0 items-center px-3 text-[11px] text-ink-500 whitespace-nowrap">
          Gold rate includes 8% making charges + 3% GST · Silver rate is spot-only, excludes GST &amp; making charges
        </div>
      </div>
    </div>
  );
}
