/** Our CoinBharat price strip, shown directly under the gold-silver ticker. */
export function CryptoTicker() {
  return (
    <div className="bg-ink-950 border-b border-ink-800">
      <div className="max-w-7xl mx-auto">
        <iframe
          src="https://coinbharat.xyz/widget-embed.html?style=ticker&count=20&theme=light&speed=10"
          title="Live crypto prices by CoinBharat"
          height={35}
          loading="lazy"
          className="block w-full overflow-hidden border-0"
        />
        <p className="px-3 py-1 text-[11px] text-ink-400">
          Crypto products are unregulated and can be highly risky.
        </p>
      </div>
    </div>
  );
}
