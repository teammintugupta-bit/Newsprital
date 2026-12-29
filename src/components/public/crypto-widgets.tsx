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
      {/* Our own ticker. It follows the site's light or dark theme. */}
      <iframe
        src={`https://coinbharat.xyz/widget-embed.html?style=ticker&count=8&theme=${theme}&speed=60`}
        title="Live crypto prices by CoinBharat"
        height={46}
        loading="lazy"
        className="block w-full overflow-hidden rounded-[10px] border-0"
      />
      <Widget
        name="symbol-overview"
        height={460}
        config={{ ...common, height: 460, symbols: COINS.map(([title, s]) => [title, `${s}|12M`]) }}
      />
      <p className="text-xs text-ink-400">
        Ticker by CoinBharat. Charts in US dollars by{" "}
        <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer" className="underline">
          TradingView
        </a>
        . For information only, not investment advice.
      </p>
    </div>
  );
}
