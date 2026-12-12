import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { VisitTracker } from "@/components/public/visit-tracker";
import { PushPrompt } from "@/components/public/push-prompt";
import { InstallPrompt } from "@/components/public/install-prompt";
import { AdSlot } from "@/components/public/ad-slot";
import { getNavCategories, getSiteSettings } from "@/lib/data/site";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings] = await Promise.all([
    getNavCategories(),
    getSiteSettings().catch(() => ({}) as Record<string, string>),
  ]);
  const navCategories = categories.map((c) => ({ nameHi: c.nameHi, nameEn: c.nameEn, slug: c.slug }));

  return (
    <>
      <VisitTracker />
      <SiteHeader categories={navCategories} />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={navCategories} settings={settings} adSlot={<AdSlot slot="footer" />} />
      <PushPrompt />
      <InstallPrompt />
    </>
  );
}
