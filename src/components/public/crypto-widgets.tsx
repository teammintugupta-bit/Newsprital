"use client";
import { Widget } from "@/components/public/market-widgets";
import { useTheme } from "@/components/providers/theme-provider";

const COINS: [string, string][] = [
  ["Bitcoin", "BITSTAMP:BTCUSD"],
  ["Ethereum", "BITSTAMP:ETHUSD"],
  ["XRP", "BITSTAMP:XRPUSD"],
  ["Solana", "COINBASE:SOLUSD"],
  ["Cardano", "COINBASE:ADAUSD"],
  ["Dogecoin", "COINBASE:DOGEUSD"],
];

export function CryptoWidgets() {
  const { theme } = useTheme();
  const common = { colorTheme: theme, isTransparent: true, locale: "en", width: "100%" };

  return (
    <div className="space-y-6">
      <Widget
        name="symbol-overview"
        height={460}
        config={{ ...common, height: 460, symbols: COINS.map(([title, s]) => [title, `${s}|12M`]) }}
      />
      {/* Referral advertisement: keep the label and risk warning together with the button. */}
      <aside aria-label="Advertisement" className="rounded-xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 space-y-3">
        <p className="text-xs font-semibold text-ink-500">Ad · Referral link. Ingloble News may earn a reward if you sign up.</p>
        <a
          href="https://invite.coindcx.com/94557451"
          target="_blank"
          rel="sponsored nofollow noopener noreferrer"
          className="flex h-12 items-center justify-center rounded-full bg-brand-600 text-base font-bold text-white"
        >
          Buy Crypto on CoinDCX
        </a>
        <p className="text-sm font-semibold text-ink-900 dark:text-white">
          Crypto products and NFTs are unregulated and can be highly risky. There may be no regulatory recourse for any
          loss from such transactions.
        </p>
      </aside>
      <p className="text-xs text-ink-400">
        Charts and prices in US dollars by{" "}
        <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer" className="underline">
          TradingView
        </a>
        . For information only, not investment advice.
      </p>
    </div>
  );
}
