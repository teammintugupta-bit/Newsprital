"use client";
import { useSiteLocale } from "@/lib/hooks/use-site-locale";
import { siteT } from "@/lib/i18n/site-dictionary";
import type { MetalPrices } from "@/lib/data/metals";

function formatInr(n: number) {
  return Math.round(n).toLocaleString("en-IN");
}

export function MetalTicker({ prices }: { prices: MetalPrices | null }) {
  const [locale] = useSiteLocale();
  const t = (hi: string) => siteT(locale, hi);

  if (!prices) return null;

  return (
    <div className="bg-ink-950 text-ink-200 border-b border-ink-800">
      <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
        <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
          <span className="text-amber-400">●</span>
          {t("सोना")} (24K)
          <span className="text-white font-semibold">₹{formatInr(prices.goldPer10g)}</span>
          <span className="text-ink-400">/ 10 {t("ग्राम")}</span>
        </span>
        <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
          <span className="text-ink-300">●</span>
          {t("चांदी")}
          <span className="text-white font-semibold">₹{formatInr(prices.silverPerKg)}</span>
          <span className="text-ink-400">/ {t("किलो")}</span>
        </span>
        <span className="text-ink-500 whitespace-nowrap ml-auto">
          {t("अंतरराष्ट्रीय हाजिर भाव")}
          {prices.stale ? ` · ${t("पिछला अपडेट")}` : ""}
        </span>
      </div>
    </div>
  );
}
