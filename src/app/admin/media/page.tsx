import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { MediaLibrary } from "@/components/admin/media-library";
import { getIntegrationStatuses } from "@/lib/integrations-status";

export const metadata = { title: "Media Library" };

export default async function AdminMediaPage() {
  const items = await db.select().from(media).orderBy(desc(media.createdAt)).limit(100);
  const storage = getIntegrationStatuses().find((s) => s.key === "storage");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Media Library</h1>
        <p className="text-sm text-ink-500">Upload and manage images (auto-converted to WebP)</p>
      </div>
      {storage && !storage.configured && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-sm px-4 py-3">
          स्थायी फ़ाइल स्टोरेज (Vercel Blob) अभी सेटअप नहीं है, इसलिए अपलोड की गई फ़ाइलें अगले डिप्लॉय
          के बाद गायब हो सकती हैं। इसे स्थायी रूप से ठीक करने के लिए डेवलपर से संपर्क करें।
        </div>
      )}
      <MediaLibrary initial={items} />
    </div>
  );
}
