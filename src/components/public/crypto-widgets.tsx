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
        name="ticker-tape"
        height={46}
        config={{ ...common, displayMode: "adaptive", symbols: COINS.map(([title, proName]) => ({ title, proName })) }}
      />
      <Widget
        name="symbol-overview"
        height={460}
        config={{ ...common, height: 460, symbols: COINS.map(([title, s]) => [title, `${s}|12M`]) }}
      />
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
