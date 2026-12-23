"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X, Images } from "lucide-react";
import { AUTHOR_GALLERY_PHOTOS } from "@/lib/data/author-gallery";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function AuthorPhotoGallery({ fullGalleryHref }: { fullGalleryHref?: string } = {}) {
  const photos = AUTHOR_GALLERY_PHOTOS;

  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [edge, setEdge] = useState<{ start: boolean; end: boolean }>({ start: true, end: false });

  // Stagger the cards in as the strip scrolls into view.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.children);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(cards, { opacity: 1, y: 0, scale: 1 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 28, scale: 0.94 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: track, start: "top 85%", once: true },
        }
      );
    }, track);
    return () => ctx.revert();
  }, []);

  const updateEdge = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateEdge();
    el.addEventListener("scroll", updateEdge, { passive: true });
    window.addEventListener("resize", updateEdge);
    return () => {
      el.removeEventListener("scroll", updateEdge);
      window.removeEventListener("resize", updateEdge);
    };
  }, [updateEdge]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.min(el.clientWidth * 0.86, 520);
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  };

  const open = (i: number) => setOpenIndex(i);
  const close = useCallback(() => setOpenIndex(null), []);
  const next = useCallback(() => setOpenIndex((i) => (i === null ? i : (i + 1) % photos.length)), [photos.length]);
  const prev = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length)),
    [photos.length]
  );

  // Lightbox keyboard controls + body scroll lock.
  useEffect(() => {
    if (openIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [openIndex, close, next, prev]);

  return (
    <section ref={sectionRef} id="author-gallery" className="scroll-mt-20">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="w-1.5 h-6 rounded-full bg-brand-600" />
          <h2 className="font-display font-bold text-xl md:text-2xl text-ink-900 dark:text-white">
            {"In Photos"}
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={edge.start}
            aria-label={"Scroll left"}
            className="w-9 h-9 rounded-full border border-ink-200 dark:border-ink-700 flex items-center justify-center text-ink-600 dark:text-ink-300 hover:border-brand-400 hover:text-brand-600 disabled:opacity-30 disabled:hover:border-ink-200 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={edge.end}
            aria-label={"Scroll right"}
            className="w-9 h-9 rounded-full border border-ink-200 dark:border-ink-700 flex items-center justify-center text-ink-600 dark:text-ink-300 hover:border-brand-400 hover:text-brand-600 disabled:opacity-30 disabled:hover:border-ink-200 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
        >
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => open(i)}
              className="group relative shrink-0 w-[62vw] max-w-[260px] sm:w-56 snap-start rounded-2xl overflow-hidden ring-1 ring-ink-100 dark:ring-ink-800 shadow-sm hover:shadow-lg transition-shadow text-left"
              style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
            >
              <Image
                src={photo.src}
                alt={photo.captionEn}
                fill
                sizes="(max-width: 640px) 62vw, 224px"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0 opacity-80 group-hover:opacity-95 transition-opacity" />
              <p className="absolute bottom-0 left-0 right-0 p-3 text-xs sm:text-sm font-medium text-white leading-snug drop-shadow">
                {photo.captionEn}
              </p>
            </button>
          ))}
        </div>
        {/* Edge fade hints so the strip visibly reads as scrollable */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-white dark:from-ink-950 to-transparent sm:hidden" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white dark:from-ink-950 to-transparent" />
      </div>

      {fullGalleryHref ? (
        // This strip only ever shows the same fixed set of photos, so a
        // "view full gallery" link here must actually take the reader
        // somewhere with more (the real gallery page) rather than just
        // reopening the identical photos they're already looking at.
        <Link
          href={fullGalleryHref}
          className="inline-flex items-center gap-2 mt-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          <Images className="w-4 h-4" />
          {"View full photo gallery"}
        </Link>
      ) : (
        <a
          href="#author-gallery"
          onClick={(e) => {
            e.preventDefault();
            sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            if (photos.length) open(0);
          }}
          className="inline-flex items-center gap-2 mt-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          <Images className="w-4 h-4" />
          {"View all photos"}
        </a>
      )}

      {openIndex !== null && (
        <Lightbox
          photo={photos[openIndex]}
          onClose={close}
          onNext={next}
          onPrev={prev}
          index={openIndex}
          total={photos.length}
        />
      )}
    </section>
  );
}

function Lightbox({
  photo,
  onClose,
  onNext,
  onPrev,
  index,
  total,
}: {
  photo: (typeof AUTHOR_GALLERY_PHOTOS)[number];
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  index: number;
  total: number;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const prevIndexRef = useRef(index);

  // Fade + scale the whole lightbox in on first mount.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" });
  }, []);

  // Directional cross-fade/slide whenever the photo changes.
  useEffect(() => {
    const el = imgWrapRef.current;
    if (!el) {
      prevIndexRef.current = index;
      return;
    }
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dir = index > prevIndexRef.current || (prevIndexRef.current === total - 1 && index === 0) ? 1 : -1;
    prevIndexRef.current = index;
    if (prefersReduced) {
      gsap.set(el, { opacity: 1, x: 0, scale: 1 });
      return;
    }
    gsap.fromTo(
      el,
      { opacity: 0, x: dir * 28, scale: 0.98 },
      { opacity: 1, x: 0, scale: 1, duration: 0.45, ease: "power3.out" }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return (
    <div
      ref={boxRef}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm px-3 py-8 sm:px-10"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={"Photo gallery viewer"}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={"Close"}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <span className="absolute top-4 left-4 sm:top-6 sm:left-6 text-xs sm:text-sm font-medium text-white/70 tabular-nums">
        {index + 1} / {total}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label={"Previous photo"}
        className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <div
        ref={imgWrapRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[78vh] flex flex-col items-center"
      >
        <div
          className="relative w-full rounded-xl overflow-hidden shadow-2xl"
          style={{ aspectRatio: `${photo.width} / ${photo.height}`, maxHeight: "68vh" }}
        >
          <Image
            src={photo.src}
            alt={photo.captionEn}
            fill
            sizes="90vw"
            className="object-contain bg-black"
            priority
          />
        </div>
        <p className="mt-4 text-center text-sm sm:text-base font-medium text-white/90 max-w-xl">
          {photo.captionEn}
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label={"Next photo"}
        className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
    </div>
  );
}
