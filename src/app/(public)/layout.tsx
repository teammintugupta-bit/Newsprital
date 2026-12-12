import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { getNavCategories, getSiteSettings } from "@/lib/data/site";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings] = await Promise.all([getNavCategories(), getSiteSettings().catch(() => ({}) as Record<string, string>)]);
  const navCategories = categories.map((c) => ({ nameHi: c.nameHi, slug: c.slug }));

  return (
    <>
      <SiteHeader categories={navCategories} />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={navCategories} settings={settings} />
    </>
  );
}
