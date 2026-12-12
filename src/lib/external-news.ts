// Fetches real, currently-published Hindi news headlines from an external
// syndication API (newsdata.io), so the site has genuine live content to show
// before the editorial team starts publishing its own articles.
//
// Important: this is syndicated third-party content. Every item is rendered
// with its original source name and a link back to the original article
// (see external-news-section.tsx) — never presented as this site's own
// reporting, and never the full article body, only the headline/snippet the
// API provides.

export type ExternalNewsItem = {
  id: string;
  title: string;
  description: string | null;
  link: string;
  imageUrl: string | null;
  sourceName: string;
  pubDate: string | null;
};

type NewsDataArticle = {
  article_id: string;
  title: string;
  description: string | null;
  link: string;
  image_url: string | null;
  source_name?: string;
  source_id?: string;
  pubDate: string | null;
  language?: string;
};

type NewsDataResponse = {
  status: string;
  results?: NewsDataArticle[];
  message?: string;
};

/**
 * Returns the latest Hindi-language news headlines, or an empty array if no
 * API key is configured or the request fails — callers should treat this as
 * an optional section, not a hard dependency.
 */
export async function getExternalHindiNews(limit = 8): Promise<ExternalNewsItem[]> {
  const apiKey = process.env.NEWSDATA_API_KEY;
  if (!apiKey) return [];

  const url = new URL("https://newsdata.io/api/1/latest");
  url.searchParams.set("apikey", apiKey);
  url.searchParams.set("language", "hi");
  url.searchParams.set("country", "in");

  try {
    const res = await fetch(url.toString(), {
      // Cache at the edge/server for 15 minutes so we don't burn through the
      // free-tier request quota on every page view.
      next: { revalidate: 900 },
    });

    if (!res.ok) {
      console.error("[external-news] newsdata.io request failed:", res.status, await res.text());
      return [];
    }

    const data = (await res.json()) as NewsDataResponse;
    if (data.status !== "success" || !data.results) {
      console.error("[external-news] newsdata.io returned an error:", data.message);
      return [];
    }

    return data.results
      .filter((a) => a.title && a.link)
      .slice(0, limit)
      .map((a) => ({
        id: a.article_id,
        title: a.title,
        description: a.description,
        link: a.link,
        imageUrl: a.image_url,
        sourceName: a.source_name ?? a.source_id ?? "बाहरी स्रोत",
        pubDate: a.pubDate,
      }));
  } catch (err) {
    console.error("[external-news] Failed to fetch newsdata.io:", err);
    return [];
  }
}
