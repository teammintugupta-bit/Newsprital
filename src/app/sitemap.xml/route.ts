import { db } from "@/lib/db";
import { articles, categories, media } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { notSponsored } from "@/lib/data/articles";

// Rebuilt every five minutes, so new articles appear without a redeploy.
export const revalidate = 300;

export async function GET() {
  const base = process.env.APP_URL ?? "http://localhost:3000";

  const [publishedArticles, cats] = await Promise.all([
    db
      .select({ slug: articles.slug, updatedAt: articles.updatedAt, categoryId: articles.categoryId })
      .from(articles)
      // Only articles with a real featured image are reachable on the
      // site at all now (see getArticleBySlug) — exclude the rest so the
      // sitemap never submits a URL that 404s.
      .innerJoin(media, eq(articles.featuredImageId, media.id))
      .where(and(eq(articles.status, "published"), notSponsored())),
    db.select({ id: categories.id, slug: categories.slug }).from(categories),
  ]);

  // Categories without our own articles are noindex, so they aren't submitted.
  const withArticles = new Set(publishedArticles.map((a) => a.categoryId));

  const urls = [
    ...["about", "contact", "trust", "corrections", "advertise", "calculators"].map(
      (p) => `<url><loc>${base}/${p}</loc><changefreq>monthly</changefreq><priority>0.3</priority></url>`
    ),
    `<url><loc>${base}/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>`,
    ...cats.filter((c) => withArticles.has(c.id)).map(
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
