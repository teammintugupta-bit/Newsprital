import "server-only";

// Live gold/silver prices, sourced from xaus.com's free public API (no key
// required: https://xaus.com/api). The underlying number is the
// international spot rate (LBMA/COMEX-based) converted to INR — there is no
// free, keyless, officially-hosted feed of IBJA's own twice-daily polled
// "tradable price" (the actual India trade benchmark; India Bullion and
// Jewellers Association). The BIS CARE app, despite the name suggesting a
// price source, only verifies hallmark/HUID purity — it does not publish
// rates at all.
//
// The 22K/18K/16K jewellery figures below are derived from the 24K
// (999-purity) spot-in-INR rate using the standard karat fineness ratio
// (K/24) — the same method visibly used by major Indian gold-rate portals
// (Groww, BankBazaar, Niftytrader) when they're not quoting a paid IBJA feed.
// This is a reasonable, India-recognisable approximation, but it is still a
// computed estimate, not a live scrape of IBJA's bulletin. Each karat's
// perGram/per10g is the bare metal-only estimate; perGramWithCharges/
// per10gWithCharges additionally layers on flat 8% making charges + 3% GST
// (see withGoldCharges below) to approximate what a buyer would actually
// pay at a jeweller — the UI displays the latter. Silver is shown at its
// spot-only rate with no such markup.
const TROY_OUNCE_IN_GRAMS = 31.1034768;

const KARAT_FINENESS: Record<24 | 22 | 18 | 16, number> = {
  24: 24 / 24,
  22: 22 / 24,
  18: 18 / 24,
  16: 16 / 24,
};

// Standard Indian jewellery-retail add-ons: making charges applied to the
// metal cost, then GST applied on top of that subtotal. Both are flat,
// typical-average rates for display purposes — an individual jeweller's
// actual making charge varies by design and is not something a spot-price
// feed can know.
const GOLD_MAKING_CHARGE_RATE = 0.08;
const GOLD_GST_RATE = 0.03;

function withGoldCharges(basePrice: number) {
  const withMaking = basePrice * (1 + GOLD_MAKING_CHARGE_RATE);
  return withMaking * (1 + GOLD_GST_RATE);
}

export type GoldByKarat = Record<
  24 | 22 | 18 | 16,
  { perGram: number; per10g: number; perGramWithCharges: number; per10gWithCharges: number }
>;

export type MetalPrices = {
  gold: GoldByKarat;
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
    const gold24kPerGram = Number(data?.xau?.price);
    const silverUsdOz = Number(data?.silver_usd_oz);
    const fxRate = Number(data?.fx_rate); // USD -> INR, since currency=INR was requested

    if (![gold24kPerGram, silverUsdOz, fxRate].every(Number.isFinite)) {
      console.error("[metals] unexpected response shape from xaus.com", data);
      return null;
    }

    const gold = Object.fromEntries(
      (Object.entries(KARAT_FINENESS) as [string, number][]).map(([karat, fineness]) => {
        const perGram = gold24kPerGram * fineness;
        const perGramWithCharges = withGoldCharges(perGram);
        return [
          karat,
          { perGram, per10g: perGram * 10, perGramWithCharges, per10gWithCharges: perGramWithCharges * 10 },
        ];
      })
    ) as GoldByKarat;

    const silverPerGram = (silverUsdOz / TROY_OUNCE_IN_GRAMS) * fxRate;

    return {
      gold,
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
