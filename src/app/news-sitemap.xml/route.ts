import { db } from "@/lib/db";
import { articles, media } from "@/lib/db/schema";
import { and, eq, gte } from "drizzle-orm";

/**
 * Google News sitemap — must only include articles published within the
 * last 48 hours, per Google News sitemap guidelines. Also excludes any
 * article without a real featured image, since those aren't reachable on
 * the site at all (see getArticleBySlug).
 */
export async function GET() {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const twoDaysAgo = new Date(Date.now() - 48 * 3600 * 1000);

  const recent = await db
    .select({
      slug: articles.slug,
      title: articles.title,
      publishedAt: articles.publishedAt,
      language: articles.language,
    })
    .from(articles)
    .innerJoin(media, eq(articles.featuredImageId, media.id))
    .where(and(eq(articles.status, "published"), gte(articles.publishedAt, twoDaysAgo)));

  const urls = recent
    .map(
      (a) => `<url>
  <loc>${base}/article/${encodeURIComponent(a.slug)}</loc>
  <news:news>
    <news:publication>
      <news:name>हिंदी समाचार</news:name>
      <news:language>${a.language}</news:language>
    </news:publication>
    <news:publication_date>${(a.publishedAt ?? new Date()).toISOString()}</news:publication_date>
    <news:title>${escapeXml(a.title)}</news:title>
  </news:news>
</url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${urls}\n</urlset>`;

  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}

function escapeXml(s: string) {
  return s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
}
