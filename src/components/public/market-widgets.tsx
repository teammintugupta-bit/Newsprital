"use client";
import { useEffect, useRef } from "react";
import { useTheme } from "@/components/providers/theme-provider";

// BSE symbols: TradingView's free widgets don't license every exchange.
const STOCKS: [string, string][] = [
  ["Sensex", "BSE:SENSEX"],
  ["Reliance", "BSE:RELIANCE"],
  ["TCS", "BSE:TCS"],
  ["HDFC Bank", "BSE:HDFCBANK"],
  ["Infosys", "BSE:INFY"],
  ["ICICI Bank", "BSE:ICICIBANK"],
  ["SBI", "BSE:SBIN"],
  ["USD/INR", "FX_IDC:USDINR"],
];

/** Embeds one of TradingView's free widgets (their branding must stay). */
export function Widget({ name, config, height }: { name: string; config: object; height: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const json = JSON.stringify(config);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const target = document.createElement("div");
    target.className = "tradingview-widget-container__widget";
    const script = document.createElement("script");
    script.src = `https://s3.tradingview.com/external-embedding/embed-widget-${name}.js`;
    script.async = true;
    script.textContent = json;
    box.replaceChildren(target, script);
    return () => box.replaceChildren();
  }, [name, json]);

  return <div ref={ref} className="tradingview-widget-container" style={{ minHeight: height }} />;
}

export function MarketWidgets() {
  const { theme } = useTheme();
  const common = { colorTheme: theme, isTransparent: true, locale: "en", width: "100%" };

  return (
    <div className="space-y-6">
      <Widget
        name="ticker-tape"
        height={46}
        config={{ ...common, displayMode: "adaptive", symbols: STOCKS.map(([title, proName]) => ({ title, proName })) }}
      />
      <Widget
        name="symbol-overview"
        height={460}
        config={{ ...common, height: 460, symbols: STOCKS.map(([title, s]) => [title, `${s}|12M`]) }}
      />
      <p className="text-xs text-ink-400">
        Charts and prices by{" "}
        <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer" className="underline">
          TradingView
        </a>
        . Prices may be delayed. For information only, not investment advice.
      </p>
    </div>
  );
}
