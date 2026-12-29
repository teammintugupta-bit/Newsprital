import type { Metadata } from "next";
import { CryptoWidgets } from "@/components/public/crypto-widgets";
import { ExternalNewsSection } from "@/components/public/external-news-section";
import { getCryptoNews } from "@/lib/external-news";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Crypto: Live Prices and News",
  description: "Bitcoin, Ethereum and other crypto prices with the latest headlines.",
  // Holds only third-party charts and headlines, so it is kept out of search.
  robots: { index: false, follow: true },
};

export default async function CryptoPage() {
  const news = await getCryptoNews(16);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white">Crypto</h1>
      <p className="rounded-lg border border-amber-400 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm font-semibold text-ink-900 dark:text-white">
        Crypto products and NFTs are unregulated and can be highly risky. There may be no regulatory recourse for any
        loss from such transactions.
      </p>
      <CryptoWidgets />
      <ExternalNewsSection items={news} title="Crypto News" accent="#B45309" />
    </div>
  );
}
