import { db } from "@/lib/db";
import { advertisements } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { AdsManager } from "@/components/admin/ads-manager";

export const metadata = { title: "Advertisements" };

export default async function AdminAdsPage() {
  const items = await db.select().from(advertisements).orderBy(desc(advertisements.createdAt));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Advertisements</h1>
        <p className="text-sm text-ink-500">Manage ad placements across the site</p>
      </div>
      <AdsManager initial={items} />
    </div>
  );
}
