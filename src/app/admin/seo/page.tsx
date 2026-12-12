import { getSiteSettings } from "@/lib/data/site";
import { SettingsForm } from "@/components/admin/settings-form";
import Link from "next/link";
import { FileText, Rss } from "lucide-react";

export const metadata = { title: "SEO" };

export default async function AdminSeoPage() {
  const settings = await getSiteSettings();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">SEO Management</h1>
        <p className="text-sm text-ink-500">Default metadata, sitemaps and feeds</p>
      </div>
      <div className="flex gap-3">
        <Link href="/sitemap.xml" target="_blank" className="flex items-center gap-1.5 text-sm bg-white border border-ink-200 px-3 py-2 rounded-lg hover:bg-ink-50">
          <FileText className="w-4 h-4" /> sitemap.xml
        </Link>
        <Link href="/news-sitemap.xml" target="_blank" className="flex items-center gap-1.5 text-sm bg-white border border-ink-200 px-3 py-2 rounded-lg hover:bg-ink-50">
          <FileText className="w-4 h-4" /> news-sitemap.xml
        </Link>
        <Link href="/rss.xml" target="_blank" className="flex items-center gap-1.5 text-sm bg-white border border-ink-200 px-3 py-2 rounded-lg hover:bg-ink-50">
          <Rss className="w-4 h-4" /> RSS Feed
        </Link>
        <Link href="/robots.txt" target="_blank" className="flex items-center gap-1.5 text-sm bg-white border border-ink-200 px-3 py-2 rounded-lg hover:bg-ink-50">
          <FileText className="w-4 h-4" /> robots.txt
        </Link>
      </div>
      <SettingsForm
        initial={settings}
        fields={[
          { key: "default_og_image", label: "Default Open Graph Image URL" },
        ]}
      />
    </div>
  );
}
