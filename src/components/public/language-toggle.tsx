"use client";
import { useSiteLocale } from "@/lib/hooks/use-site-locale";
import { Languages } from "lucide-react";

/** Reader-facing Hindi/English toggle. Switches the site's own chrome text
 * via a dictionary and, on article pages, triggers a live machine
 * translation of that article's title/excerpt/content.
 *
 * `compact`: on narrow phones, show only the icon (same footprint as the
 * search/theme buttons next to it) and reveal the "English"/"हिंदी" label
 * once there's room (`sm:` and up), so adding this control never forces
 * the header's other icons to shrink below a tappable size. */
export function LanguageToggle({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const [locale, setLocale] = useSiteLocale();

  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "hi" ? "en" : "hi")}
      className={`flex items-center justify-center gap-1 rounded-full sm:rounded-lg border border-ink-200 dark:border-ink-700 text-xs font-semibold text-ink-600 dark:text-ink-300 hover:border-brand-400 hover:text-brand-600 transition-colors ${
        compact ? "p-2 sm:px-2.5 sm:py-1.5" : "px-2.5 py-1.5"
      } ${className}`}
      title="भाषा बदलें / Change language"
    >
      <Languages className="w-3.5 h-3.5 sm:w-3.5 sm:h-3.5 shrink-0" />
      <span className={compact ? "hidden sm:inline" : ""}>{locale === "hi" ? "English" : "हिंदी"}</span>
    </button>
  );
}
