"use client";
import { useSiteLocale } from "@/lib/hooks/use-site-locale";
import { Languages } from "lucide-react";

/** Reader-facing Hindi/English toggle. Switches the site's own chrome text
 * via a dictionary and, on article pages, triggers a live machine
 * translation of that article's title/excerpt/content. */
export function LanguageToggle({ className = "" }: { className?: string }) {
  const [locale, setLocale] = useSiteLocale();

  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "hi" ? "en" : "hi")}
      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-ink-200 dark:border-ink-700 text-xs font-semibold text-ink-600 dark:text-ink-300 hover:border-brand-400 hover:text-brand-600 transition-colors ${className}`}
      title="भाषा बदलें / Change language"
    >
      <Languages className="w-3.5 h-3.5" />
      {locale === "hi" ? "English" : "हिंदी"}
    </button>
  );
}
