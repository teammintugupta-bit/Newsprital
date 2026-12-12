import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { getNavCategories } from "@/lib/data/site";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const categories = await getNavCategories();
  const navCategories = categories.map((c) => ({ nameHi: c.nameHi, slug: c.slug }));

  return (
    <>
      <SiteHeader categories={navCategories} />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={navCategories} />
    </>
  );
}
