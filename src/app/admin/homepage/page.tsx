import { getAllHomepageSectionsForAdmin } from "@/lib/data/site";
import { HomepageManager } from "@/components/admin/homepage-manager";

export const metadata = { title: "Homepage Layout" };

export default async function AdminHomepagePage() {
  const sections = await getAllHomepageSectionsForAdmin();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Homepage Layout</h1>
        <p className="text-sm text-ink-500">Control which sections appear on the public homepage</p>
      </div>
      <HomepageManager initial={sections} />
    </div>
  );
}
