import "server-only";

// Live gold/silver spot prices, sourced from xaus.com's free public API (no
// key required: https://xaus.com/api). These are international spot rates
// (LBMA/COMEX-based) converted to INR — NOT the India retail bullion/jeweller
// rate, which runs higher due to import duty, GST and making charges. The
// ticker UI must say so explicitly to avoid misleading readers who compare
// against other sites' "आज का भाव" (India retail) figures.
const TROY_OUNCE_IN_GRAMS = 31.1034768;

export type MetalPrices = {
  goldPerGram: number;
  goldPer10g: number;
  silverPerGram: number;
  silverPerKg: number;
  asOf: string | null;
  stale: boolean;
};

export async function getMetalPrices(): Promise<MetalPrices | null> {
  try {
    const res = await fetch("https://xaus.com/api/v1/spot?currency=INR&unit=gram", {
      // Refreshed a few times a day is plenty for a display ticker; avoids
      // hammering a free, keyless third-party API on every request.
      next: { revalidate: 21600 },
    });
    if (!res.ok) return null;

    const data = await res.json();
    const goldPerGram = Number(data?.xau?.price);
    const silverUsdOz = Number(data?.silver_usd_oz);
    const fxRate = Number(data?.fx_rate); // USD -> INR, since currency=INR was requested

    if (![goldPerGram, silverUsdOz, fxRate].every(Number.isFinite)) {
      console.error("[metals] unexpected response shape from xaus.com", data);
      return null;
    }

    const silverPerGram = (silverUsdOz / TROY_OUNCE_IN_GRAMS) * fxRate;

    return {
      goldPerGram,
      goldPer10g: goldPerGram * 10,
      silverPerGram,
      silverPerKg: silverPerGram * 1000,
      asOf: typeof data?.updated_at === "string" ? data.updated_at : null,
      stale: Boolean(data?.stale),
    };
  } catch (err) {
    console.error("[metals] failed to fetch spot prices:", err);
    return null;
  }
}
