import { CryptoTicker } from "@/components/public/crypto-ticker";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { VisitTracker } from "@/components/public/visit-tracker";
import { PushPrompt } from "@/components/public/push-prompt";
import { InstallPrompt } from "@/components/public/install-prompt";
import { AdSlot } from "@/components/public/ad-slot";
import { MetalTicker } from "@/components/public/metal-ticker";
import { getNavCategories, getSiteSettings } from "@/lib/data/site";
import { getMetalPrices } from "@/lib/data/metals";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings, metalPrices] = await Promise.all([
    getNavCategories(),
    getSiteSettings().catch(() => ({}) as Record<string, string>),
    getMetalPrices().catch(() => null),
  ]);
  const navCategories = categories.map((c) => ({ nameEn: c.nameEn, slug: c.slug }));

  return (
    <>
      <VisitTracker />
      <SiteHeader categories={navCategories} />
      <MetalTicker prices={metalPrices} />
      <CryptoTicker />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={navCategories} settings={settings} adSlot={<AdSlot slot="footer" />} />
      <PushPrompt />
      <InstallPrompt />
    </>
  );
}
