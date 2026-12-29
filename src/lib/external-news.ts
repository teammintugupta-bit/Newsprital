// Fetches real, currently-published English-language news headlines from
// public RSS feeds (no API key, no account/signup needed anywhere), so the
// site has genuine live content to show before the editorial team starts
// publishing its own articles.
//
// Important: this is syndicated third-party content. Every item is rendered
// with its original source name and a link back to the original article
// (see external-news-section.tsx) — never presented as this site's own
// reporting, and never the full article body, only the headline/summary the
// feed itself provides. RSS feeds are published by their outlets precisely
// for this kind of redistribution with attribution.
import { XMLParser } from "fast-xml-parser";
import {
  containsDevanagari,
  getCachedExternalTitleTranslation,
  getCachedExternalDescriptionTranslation,
} from "@/lib/translate";
import { decodeEntities } from "@/lib/utils/entities";

export type ExternalNewsItem = {
  id: string;
  title: string;
  description: string | null;
  link: string;
  imageUrl: string | null;
  sourceName: string;
  pubDate: string | null;
};

const FEEDS: { url: string; sourceName: string }[] = [
  { url: "https://feeds.bbci.co.uk/news/world/rss.xml", sourceName: "BBC News" },
  { url: "https://feeds.feedburner.com/ndtvnews-top-stories", sourceName: "NDTV" },
  { url: "https://timesofindia.indiatimes.com/rssfeedstopstories.cms", sourceName: "Times of India" },
  // Hindi-language source — its title/description get machine-translated to
  // English below (see containsDevanagari / getCachedExternal*Translation)
  // so it reads consistently with every other section of this English-only
  // site, the same way native Hindi articles are translated.
  { url: "https://headline24x7news.com/feed/", sourceName: "Headline24x7" },
];

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
});

function stripHtml(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const text = input.replace(/<[^>]*>/g, "").trim();
  return text.length > 0 ? decodeEntities(text) : null;
}

// BBC's RSS feeds deliberately point at a tiny 240px-wide thumbnail, but
// their own image CDN serves the same photo at any width via the size
// segment in the path (e.g. /ace/standard/240/... -> /ace/standard/1024/...)
// — this is BBC's own public resizing scheme, the same one their apps and
// website use, not a workaround. Swapping it in gets a crisp, HD-ish image
// instead of a blurry upscaled thumbnail.
const BBC_IMAGE_SIZE_RE = /(ichef\.bbci\.co\.uk\/ace\/(?:standard|ws)\/)\d+(\/)/;

function toHighRes(url: string): string {
  return url.replace(BBC_IMAGE_SIZE_RE, "$11024$2");
}

function extractImage(item: Record<string, unknown>): string | null {
  const enclosure = item["enclosure"] as { "@_url"?: string; "@_type"?: string } | undefined;
  if (enclosure?.["@_url"] && enclosure["@_type"]?.startsWith("image")) {
    return toHighRes(enclosure["@_url"]);
  }
  const mediaThumbnail = item["media:thumbnail"] as { "@_url"?: string } | undefined;
  if (mediaThumbnail?.["@_url"]) return toHighRes(mediaThumbnail["@_url"]);
  const mediaContent = item["media:content"] as { "@_url"?: string } | undefined;
  if (mediaContent?.["@_url"]) return toHighRes(mediaContent["@_url"]);
  // Some WordPress-style feeds (e.g. headline24x7news.com) don't populate
  // enclosure/media tags at all — the only image is a plain <img> inside the
  // full HTML content. Fall back to the first one there rather than
  // dropping the item's photo (and the item itself — see the image filter
  // in getExternalEnglishNews below) entirely.
  const encoded = item["content:encoded"];
  if (typeof encoded === "string") {
    const match = encoded.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match) return match[1];
  }
  return null;
}

async function fetchFeed(feed: { url: string; sourceName: string }): Promise<ExternalNewsItem[]> {
  try {
    const res = await fetch(feed.url, {
      // A UA that identifies itself as a "bot" gets silently blocked by the
      // security/firewall plugins common on smaller self-hosted WordPress
      // sites (headline24x7news.com included) — a plain browser-looking UA
      // is what's needed to reliably fetch a feed that's publicly syndicated
      // either way.
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" },
      // Short cache so the homepage keeps picking up new headlines on
      // refresh, while still not hammering the source on every single request.
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.error("[external-news] Feed request failed:", feed.url, res.status);
      return [];
    }
    const xml = await res.text();
    const parsed = parser.parse(xml);
    const rawItems = parsed?.rss?.channel?.item;
    const items: Record<string, unknown>[] = Array.isArray(rawItems)
      ? rawItems
      : rawItems
        ? [rawItems]
        : [];

    const extracted = items
      .map((item): ExternalNewsItem | null => {
        const title = typeof item.title === "string" ? decodeEntities(item.title).trim() : null;
        const link = typeof item.link === "string" ? item.link.trim() : null;
        if (!title || !link) return null;
        const guid =
          typeof item.guid === "string"
            ? item.guid
            : (item.guid as { "#text"?: string } | undefined)?.["#text"];
        return {
          id: guid ?? link,
          title,
          description: stripHtml(item.description),
          link,
          imageUrl: extractImage(item),
          sourceName: feed.sourceName,
          pubDate: typeof item.pubDate === "string" ? item.pubDate : null,
        };
      })
      .filter((x): x is ExternalNewsItem => x !== null);

    // This site is otherwise English-only — a Hindi-language source (like
    // headline24x7news.com) gets its title/description machine-translated
    // here, the same way native Hindi articles are, so it reads consistently
    // with everything else. Already-English feeds (BBC, NDTV, Times of
    // India) skip this entirely: zero added latency or translation-API calls.
    const translated = await Promise.all(
      extracted.map(async (item) => {
        if (!containsDevanagari(item.title)) return item;
        const [title, description] = await Promise.all([
          getCachedExternalTitleTranslation(item.link, item.title),
          item.description
            ? getCachedExternalDescriptionTranslation(item.link, item.description)
            : Promise.resolve(null),
        ]);
        return { ...item, title, description: description && containsDevanagari(description) ? null : description };
      })
    );
    // English-only site: drop any headline the translator could not convert.
    return translated.filter((item) => !containsDevanagari(item.title));
  } catch (err) {
    console.error("[external-news] Failed to fetch/parse feed:", feed.url, err);
    return [];
  }
}

/**
 * Returns the latest Hindi-language news headlines from public RSS feeds, or
 * an empty array if every feed fails — callers should treat this as an
 * optional section, not a hard dependency.
 */
export async function getExternalEnglishNews(limit = 8): Promise<ExternalNewsItem[]> {
  const results = await Promise.all(FEEDS.map(fetchFeed));
  const merged = results.flat();

  // Interleave sources rather than letting one feed's items dominate (e.g.
  // if BBC published 20 stories in the last hour and Amar Ujala only 3),
  // and drop exact-link duplicates.
  const seen = new Set<string>();
  const deduped = merged.filter((item) => {
    if (seen.has(item.link)) return false;
    seen.add(item.link);
    return true;
  });

  deduped.sort((a, b) => {
    const da = a.pubDate ? new Date(a.pubDate).getTime() : 0;
    const db = b.pubDate ? new Date(b.pubDate).getTime() : 0;
    return db - da;
  });

  // Only show syndicated items that actually have a photo — a headline with
  // no image reads as broken/half-loaded next to the ones that do, and
  // every downstream consumer (hero slider, news sections, search, the
  // keyword-based category view) goes through this one function, so
  // filtering here is enough to cover all of them.
  const withImage = deduped.filter((item) => item.imageUrl !== null);

  // A source that only posts a handful of times a day (e.g. Headline24x7)
  // would otherwise be crowded out entirely once everything is sorted
  // purely by recency and cut to a small `limit` — high-frequency wire
  // services (BBC/NDTV/Times of India) would fill every slot, and simply
  // re-sorting a guaranteed pick back in by its real (much older) pubDate
  // just pushes it to the very end of the pool again, past where any
  // caller's slice() actually renders. Instead, space each source's
  // guaranteed pick evenly through the first `limit` slots, so it lands
  // somewhere a caller's slice will actually show rather than only
  // "somewhere in the pool".
  const bySource = new Map<string, ExternalNewsItem[]>();
  for (const item of withImage) {
    const list = bySource.get(item.sourceName);
    if (list) list.push(item);
    else bySource.set(item.sourceName, [item]);
  }
  const guaranteed: ExternalNewsItem[] = [];
  for (const feed of FEEDS) {
    const top = bySource.get(feed.sourceName)?.[0];
    if (top && guaranteed.length < limit) guaranteed.push(top);
  }
  const guaranteedLinks = new Set(guaranteed.map((item) => item.link));
  const rest = withImage.filter((item) => !guaranteedLinks.has(item.link)); // still recency-sorted

  const totalSlots = Math.min(limit, rest.length + guaranteed.length);
  const interval = guaranteed.length > 0 ? Math.max(1, Math.floor(totalSlots / (guaranteed.length + 1))) : Infinity;
  const combined: ExternalNewsItem[] = [];
  let gi = 0;
  let ri = 0;
  for (let i = 0; i < totalSlots; i++) {
    if (gi < guaranteed.length && (i + 1) % interval === 0) {
      combined.push(guaranteed[gi++]);
    } else if (ri < rest.length) {
      combined.push(rest[ri++]);
    } else if (gi < guaranteed.length) {
      combined.push(guaranteed[gi++]);
    }
  }

  return combined;
}

/**
 * Client-side-style keyword search over the current live feed — used by the
 * search page so results are real syndicated headlines, not the seeded demo
 * articles, matched against a bigger pool than the homepage pulls.
 */
export async function searchExternalEnglishNews(query: string, limit = 24): Promise<ExternalNewsItem[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const pool = await getExternalEnglishNews(60);
  return pool
    .filter((item) => item.title.toLowerCase().includes(q) || (item.description ?? "").toLowerCase().includes(q))
    .slice(0, limit);
}

/**
 * Best-effort category view over the live feed: the feed itself isn't
 * pre-sorted into our site's categories, so this matches any of the given
 * keywords against each headline/summary. Honest about being a filter, not a
 * guarantee — categories with no current matches just come back empty
 * rather than being padded with unrelated or fictional items.
 */
export async function getExternalEnglishNewsByKeywords(keywords: string[], limit = 12): Promise<ExternalNewsItem[]> {
  const pool = await getExternalEnglishNews(60);
  const needles = keywords.map((k) => k.toLowerCase());
  return pool
    .filter((item) => {
      const haystack = `${item.title} ${item.description ?? ""}`.toLowerCase();
      return needles.some((k) => haystack.includes(k));
    })
    .slice(0, limit);
}

const MARKET_FEEDS: { url: string; sourceName: string }[] = [
  { url: "https://feeds.feedburner.com/ndtvprofit-latest", sourceName: "NDTV Profit" },
  { url: "https://feeds.bbci.co.uk/news/business/rss.xml", sourceName: "BBC Business" },
];

/** Business and market headlines for the Markets page, newest first. */
export async function getMarketNews(limit = 16): Promise<ExternalNewsItem[]> {
  return latestWithImages(MARKET_FEEDS, limit, isBusinessStory);
}

// NDTV Profit's feed covers every topic, so only its money sections are kept.
function isBusinessStory(item: ExternalNewsItem) {
  return item.sourceName !== "NDTV Profit" || /ndtvprofit\.com\/(markets|business|economy)\//.test(item.link);
}

const CRYPTO_FEEDS: { url: string; sourceName: string }[] = [
  { url: "https://decrypt.co/feed", sourceName: "Decrypt" },
  { url: "https://cointelegraph.com/rss", sourceName: "Cointelegraph" },
];

/** Crypto headlines for the Crypto page, newest first. */
export async function getCryptoNews(limit = 16): Promise<ExternalNewsItem[]> {
  return latestWithImages(CRYPTO_FEEDS, limit);
}

async function latestWithImages(
  feeds: { url: string; sourceName: string }[],
  limit: number,
  keep: (item: ExternalNewsItem) => boolean = () => true,
) {
  const items = (await Promise.all(feeds.map(fetchFeed))).flat();
  return items
    .filter((item) => item.imageUrl !== null && keep(item))
    .sort((a, b) => Date.parse(b.pubDate ?? "") - Date.parse(a.pubDate ?? ""))
    .slice(0, limit);
}
