"use client";
import { useAdminLocale } from "@/lib/hooks/use-admin-locale";
import { Languages } from "lucide-react";

/** Lets admin-panel users switch the admin UI's own text (onboarding tour,
 * integration status, etc.) between Hindi and English. Does not affect the
 * public site, which stays in Hindi regardless of this setting. */
export function AdminLocaleToggle() {
  const [locale, setLocale] = useAdminLocale();

  return (
    <div
      className="flex items-center gap-1 rounded-lg border border-ink-200 p-0.5 text-xs font-semibold"
      title="Admin panel language / एडमिन पैनल भाषा"
    >
      <Languages className="w-3.5 h-3.5 text-ink-400 ml-1.5 mr-0.5" />
      <button
        onClick={() => setLocale("hi")}
        className={`px-2 py-1 rounded-md transition-colors ${
          locale === "hi" ? "bg-brand-600 text-white" : "text-ink-500 hover:bg-ink-100"
        }`}
      >
        हिं
      </button>
      <button
        onClick={() => setLocale("en")}
        className={`px-2 py-1 rounded-md transition-colors ${
          locale === "en" ? "bg-brand-600 text-white" : "text-ink-500 hover:bg-ink-100"
        }`}
      >
        EN
      </button>
    </div>
  );
}
