import type { Metadata } from "next";
import { PriceTabs } from "@/components/public/price-tabs";
import { getMetalPrices } from "@/lib/data/metals";
import { MarketWidgets } from "@/components/public/market-widgets";
import { ExternalNewsSection } from "@/components/public/external-news-section";
import { getMarketNews } from "@/lib/external-news";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Markets: Share Prices and Business News",
  description: "Sensex, leading Indian shares, the rupee and the latest market and business headlines.",
  // Holds only third-party charts and headlines, so it is kept out of search.
  robots: { index: false, follow: true },
};

export default async function MarketsPage() {
  const [news, metals] = await Promise.all([getMarketNews(16), getMetalPrices()]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white">Markets</h1>
      <PriceTabs metals={metals} />
      <MarketWidgets />
      <ExternalNewsSection items={news} title="Market & Business News" accent="#1D4ED8" />
    </div>
  );
}
