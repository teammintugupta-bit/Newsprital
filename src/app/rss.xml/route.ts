import { getLatestArticles } from "@/lib/data/articles";

function escapeXml(s: string) {
  return s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
}

export async function GET() {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const items = await getLatestArticles(30);

  const itemsXml = items
    .map(
      (a) => `  <item>
    <title>${escapeXml(a.title)}</title>
    <link>${base}/article/${encodeURIComponent(a.slug)}</link>
    <guid>${base}/article/${encodeURIComponent(a.slug)}</guid>
    <description>${escapeXml(a.excerpt ?? "")}</description>
    <pubDate>${(a.publishedAt ?? new Date()).toUTCString()}</pubDate>
    <category>${escapeXml(a.categoryNameEn ?? "")}</category>
  </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>हिंदी समाचार</title>
  <link>${base}</link>
  <description>सच्ची खबर, सही समय पर</description>
  <language>hi</language>
${itemsXml}
</channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}
