"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Animated "count up to N" number for stat tiles, e.g. landing-page hero
 * stats. Falls back to a static final value when the user prefers reduced
 * motion, or when `target` isn't a plain number (e.g. "24/7").
 */
export function StatCounter({
  target,
  suffix = "",
  className,
}: {
  target: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || target <= 0) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const counter = { value: 0 };
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        value: target,
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
        onUpdate: () => {
          el.textContent = `${Math.round(counter.value)}${suffix}`;
        },
      });
    }, el);
    return () => ctx.revert();
  }, [target, suffix]);

  return (
    <span ref={ref} className={className}>
      0{suffix}
    </span>
  );
}
