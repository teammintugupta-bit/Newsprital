import { db } from "@/lib/db";
import { articles, categories, media } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const base = process.env.APP_URL ?? "http://localhost:3000";

  const [publishedArticles, cats] = await Promise.all([
    db
      .select({ slug: articles.slug, updatedAt: articles.updatedAt })
      .from(articles)
      // Only articles with a real featured image are reachable on the
      // site at all now (see getArticleBySlug) — exclude the rest so the
      // sitemap never submits a URL that 404s.
      .innerJoin(media, eq(articles.featuredImageId, media.id))
      .where(eq(articles.status, "published")),
    db.select({ slug: categories.slug }).from(categories),
  ]);

  const urls = [
    `<url><loc>${base}/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>`,
    `<url><loc>${base}/markets</loc><changefreq>hourly</changefreq><priority>0.8</priority></url>`,
    ...cats.map(
      (c) => `<url><loc>${base}/category/${encodeURIComponent(c.slug)}</loc><changefreq>hourly</changefreq><priority>0.8</priority></url>`
    ),
    ...publishedArticles.map(
      (a) =>
        `<url><loc>${base}/article/${encodeURIComponent(a.slug)}</loc><lastmod>${(a.updatedAt ?? new Date()).toISOString()}</lastmod><changefreq>daily</changefreq><priority>0.7</priority></url>`
    ),
  ].join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}
