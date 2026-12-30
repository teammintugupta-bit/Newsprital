import type { Metadata } from "next";
import { AdSenseScript } from "@/components/public/adsense-script";
import { Calculators } from "@/components/public/calculators";

export const metadata: Metadata = {
  title: "Calculators: EMI, SIP, Income Tax and Gratuity",
  description: "Free calculators for loan EMI, SIP value, income tax (new regime, 2026-27) and gratuity.",
};

export default function CalculatorsPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-10 space-y-6">
      <AdSenseScript />
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white">Calculators</h1>
      <Calculators />
    </div>
  );
}
