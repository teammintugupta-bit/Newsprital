"use client";
import { useState } from "react";
import { Widget } from "@/components/public/market-widgets";
import { useTheme } from "@/components/providers/theme-provider";
import type { MetalPrices } from "@/lib/data/metals";

const SYMBOLS = {
  Crypto: [
    ["Bitcoin", "BITSTAMP:BTCUSD"],
    ["Ethereum", "BITSTAMP:ETHUSD"],
    ["Solana", "COINBASE:SOLUSD"],
    ["XRP", "BITSTAMP:XRPUSD"],
    ["Dogecoin", "COINBASE:DOGEUSD"],
  ],
  Stocks: [
    ["Sensex", "BSE:SENSEX"],
    ["Reliance", "BSE:RELIANCE"],
    ["TCS", "BSE:TCS"],
    ["HDFC Bank", "BSE:HDFCBANK"],
    ["Infosys", "BSE:INFY"],
  ],
};

const TABS = ["Crypto", "Stocks", "Commodities"] as const;
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Price cards with one tab per market. */
export function PriceTabs({ metals }: { metals: MetalPrices | null }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Crypto");
  const { theme } = useTheme();

  const cards = metals
    ? [
        ["24K Gold", "10g", metals.gold[24].per10gWithCharges],
        ["22K Gold", "10g", metals.gold[22].per10gWithCharges],
        ["18K Gold", "10g", metals.gold[18].per10gWithCharges],
        ["Silver", "1 kg", metals.silverPerKg],
      ] as const
    : [];

  return (
    <section aria-label="Market prices" className="space-y-3">
      <div className="flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold ${
              tab === t
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-ink-200 dark:border-ink-800 text-ink-600 dark:text-ink-200"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Commodities" ? (
        metals ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {cards.map(([name, unit, price]) => (
                <div key={name} className="rounded-xl border border-ink-200 dark:border-ink-800 p-4">
                  <p className="text-sm font-semibold text-ink-500">
                    {name} <span className="font-normal">/ {unit}</span>
                  </p>
                  <p className="font-display font-extrabold text-xl text-ink-900 dark:text-white">{inr(price)}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-ink-400">
              Estimates from international spot rates. Gold includes 8% making charges and 3% GST; silver does not.
            </p>
          </>
        ) : (
          <p className="text-sm text-ink-400">Gold and silver rates are unavailable right now.</p>
        )
      ) : (
        <>
          <Widget
            key={tab}
            name="tickers"
            height={90}
            config={{
              colorTheme: theme,
              isTransparent: true,
              locale: "en",
              width: "100%",
              showSymbolLogo: true,
              symbols: SYMBOLS[tab].map(([title, proName]) => ({ title, proName })),
            }}
          />
          <p className="text-xs text-ink-400">
            Prices by{" "}
            <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer" className="underline">
              TradingView
            </a>
            . Stock prices may be delayed. Not investment advice.
          </p>
          {tab === "Crypto" && (
            <p className="text-xs text-ink-400">
              Crypto products and NFTs are unregulated and can be highly risky. There may be no regulatory recourse for
              any loss from such transactions.
            </p>
          )}
        </>
      )}
    </section>
  );
}
