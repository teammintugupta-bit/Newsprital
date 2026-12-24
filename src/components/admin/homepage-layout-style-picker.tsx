"use client";
import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { updateSetting } from "@/lib/actions/moderation";
import { HOMEPAGE_LAYOUT_STYLES, type HomepageLayoutStyle } from "@/components/public/homepage/types";

/** A tiny CSS-only sketch of each layout so admins can tell them apart at a
 * glance without needing real screenshots wired up here. */
function LayoutPreview({ style }: { style: HomepageLayoutStyle }) {
  if (style === "magazine") {
    return (
      <div className="grid grid-cols-3 gap-1 h-16">
        <div className="col-span-2 rounded bg-ink-300 dark:bg-ink-600" />
        <div className="flex flex-col gap-1">
          <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
          <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
          <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
        </div>
      </div>
    );
  }
  if (style === "visual") {
    return (
      <div className="grid grid-cols-4 grid-rows-2 gap-1 h-16 rounded overflow-hidden bg-ink-900 p-1">
        <div className="col-span-2 row-span-2 rounded bg-ink-600" />
        <div className="col-span-2 rounded bg-ink-600" />
        <div className="rounded bg-ink-600" />
        <div className="rounded bg-ink-600" />
      </div>
    );
  }
  if (style === "minimal") {
    return (
      <div className="h-16 flex flex-col gap-1.5 justify-center px-1">
        <div className="h-2.5 w-3/4 rounded-sm bg-ink-300 dark:bg-ink-600" />
        <div className="h-1.5 w-full rounded-sm bg-ink-100 dark:bg-ink-700" />
        <div className="h-1.5 w-full rounded-sm bg-ink-100 dark:bg-ink-700" />
        <div className="h-1.5 w-2/3 rounded-sm bg-ink-100 dark:bg-ink-700" />
      </div>
    );
  }
  if (style === "split") {
    return (
      <div className="grid grid-cols-2 gap-1 h-16">
        <div className="rounded bg-ink-300 dark:bg-ink-600" />
        <div className="rounded bg-ink-300 dark:bg-ink-600" />
      </div>
    );
  }
  if (style === "ranked") {
    return (
      <div className="h-16 flex flex-col gap-1.5 justify-center px-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-sm bg-ink-200 dark:bg-ink-700 shrink-0" />
            <div className="h-1.5 rounded-sm bg-ink-100 dark:bg-ink-700" style={{ width: `${80 - i * 15}%` }} />
          </div>
        ))}
      </div>
    );
  }
  if (style === "dense") {
    return (
      <div className="grid grid-cols-3 gap-1 h-16">
        <div className="col-span-2 rounded bg-ink-300 dark:bg-ink-600" />
        <div className="flex flex-col gap-1">
          <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
          <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
        </div>
        <div className="col-span-3 grid grid-cols-5 gap-1 h-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded bg-ink-100 dark:bg-ink-700" />
          ))}
        </div>
      </div>
    );
  }
  if (style === "video") {
    return (
      <div className="h-16 flex flex-col gap-1">
        <div className="flex-1 rounded bg-ink-900 dark:bg-ink-950 relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full border border-ink-400" />
          </div>
        </div>
        <div className="flex gap-1 h-4">
          <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
          <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
          <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
        </div>
      </div>
    );
  }
  if (style === "zones") {
    return (
      <div className="grid grid-cols-3 gap-1.5 h-16">
        {[0, 1, 2].map((z) => (
          <div key={z} className="flex flex-col gap-1">
            <div className="h-1.5 w-2/3 rounded-sm bg-ink-300 dark:bg-ink-600" />
            <div className="flex-1 rounded bg-ink-100 dark:bg-ink-700" />
            <div className="flex-1 rounded bg-ink-100 dark:bg-ink-700" />
          </div>
        ))}
      </div>
    );
  }
  if (style === "columns") {
    return (
      <div className="h-16 flex flex-col gap-1.5 px-1">
        <div className="h-2 w-1/2 rounded-sm bg-ink-300 dark:bg-ink-600 border-t-2 border-ink-900 dark:border-ink-50 pt-1" />
        <div className="flex-1 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((c) => (
            <div key={c} className="flex flex-col gap-1">
              <div className="h-1 rounded-sm bg-ink-100 dark:bg-ink-700" />
              <div className="h-1 rounded-sm bg-ink-100 dark:bg-ink-700" />
              <div className="h-1 w-2/3 rounded-sm bg-ink-100 dark:bg-ink-700" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (style === "bulletin") {
    return (
      <div className="grid grid-cols-3 gap-1 h-16">
        <div className="col-span-2 rounded bg-ink-900 dark:bg-ink-950 relative">
          <div className="absolute top-1 left-1 h-1.5 w-4 rounded-sm bg-brand-600" />
        </div>
        <div className="flex flex-col gap-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex-1 rounded-sm bg-ink-100 dark:bg-ink-700 border-l-2 border-brand-600" />
          ))}
        </div>
      </div>
    );
  }
  // classic
  return (
    <div className="grid grid-cols-3 gap-1 h-16">
      <div className="col-span-2 rounded bg-ink-300 dark:bg-ink-600" />
      <div className="flex flex-col gap-1">
        <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
        <div className="flex-1 rounded bg-ink-200 dark:bg-ink-700" />
      </div>
      <div className="col-span-3 grid grid-cols-4 gap-1 h-4">
        <div className="rounded bg-ink-100 dark:bg-ink-700" />
        <div className="rounded bg-ink-100 dark:bg-ink-700" />
        <div className="rounded bg-ink-100 dark:bg-ink-700" />
        <div className="rounded bg-ink-100 dark:bg-ink-700" />
      </div>
    </div>
  );
}

export function HomepageLayoutStylePicker({ initial }: { initial: HomepageLayoutStyle }) {
  const [active, setActive] = useState(initial);
  const [isPending, startTransition] = useTransition();
  const [savedAt, setSavedAt] = useState<number | null>(null);

  function choose(style: HomepageLayoutStyle) {
    if (style === active) return;
    setActive(style);
    startTransition(async () => {
      await updateSetting("homepage_layout_style", style);
      setSavedAt(Date.now());
    });
  }

  return (
    <div className="bg-white dark:bg-ink-900 rounded-xl border border-ink-100 dark:border-ink-800 p-5">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-display font-bold text-ink-900 dark:text-white">Homepage Layout Style</h2>
        {isPending ? (
          <span className="text-xs text-ink-400">Saving…</span>
        ) : savedAt ? (
          <span className="text-xs text-emerald-600">Saved — live now</span>
        ) : null}
      </div>
      <p className="text-sm text-ink-500 dark:text-ink-400 mb-4">
        Changes how the hero and latest-news area at the top of the homepage is arranged. Every other section
        (trending, category blocks, newsletter, etc.) and all your article content stays exactly the same.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {HOMEPAGE_LAYOUT_STYLES.map((opt) => {
          const selected = opt.value === active;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => choose(opt.value)}
              className={`text-left rounded-xl border-2 p-3 transition-colors ${
                selected
                  ? "border-brand-600 bg-brand-50 dark:bg-brand-950/30"
                  : "border-ink-100 dark:border-ink-800 hover:border-ink-300 dark:hover:border-ink-600"
              }`}
            >
              <div className="mb-3 rounded-lg bg-ink-50 dark:bg-ink-950 p-2">
                <LayoutPreview style={opt.value} />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm text-ink-900 dark:text-white">{opt.label}</span>
                {selected && <Check className="w-4 h-4 text-brand-600" />}
              </div>
              <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">{opt.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
