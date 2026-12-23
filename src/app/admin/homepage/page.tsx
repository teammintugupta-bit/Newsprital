import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import { canSee } from "@/lib/auth/permissions";
import type { RoleSlug } from "@/lib/auth/permissions";
import { getAllHomepageSectionsForAdmin, getHomepageLayoutStyle } from "@/lib/data/site";
import { HomepageManager } from "@/components/admin/homepage-manager";
import { HomepageLayoutStylePicker } from "@/components/admin/homepage-layout-style-picker";

export const metadata = { title: "Homepage Layout" };

export default async function AdminHomepagePage() {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!canSee("homepage", role)) redirect("/admin");

  const [sections, layoutStyle] = await Promise.all([
    getAllHomepageSectionsForAdmin(),
    getHomepageLayoutStyle(),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Homepage Layout</h1>
        <p className="text-sm text-ink-500">Control which sections appear on the public homepage, and how the top of the page looks</p>
      </div>
      <HomepageLayoutStylePicker initial={layoutStyle} />
      <HomepageManager initial={sections} />
    </div>
  );
}
