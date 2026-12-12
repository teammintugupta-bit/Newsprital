export async function GET() {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const body = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: ${base}/sitemap.xml
Sitemap: ${base}/news-sitemap.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain" } });
}
