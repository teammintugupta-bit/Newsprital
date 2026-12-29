import "server-only";
import { unstable_cache } from "next/cache";
import { decodeEntities } from "@/lib/utils/entities";

// Hindi → English translation for native (editor-written) article content.
// Uses MyMemory (mymemory.translated.net) — a free, open, no-API-key
// translation service. Free public translation APIs like this have modest
// daily volume quotas (roughly a few thousand words/day per calling server
// on the anonymous tier) and are not guaranteed uptime/SLA infrastructure.
// They're fine to ship with now; if real traffic exhausts the quota or
// needs more reliable uptime, swap translateChunk() below for a paid
// provider (Google Cloud Translate, DeepL, or the same ANTHROPIC_API_KEY
// already wired up for the admin AI style assistant) without changing
// anything else that calls into this module.

const MYMEMORY_URL = "https://api.mymemory.translated.net/get";
const MAX_CHUNK = 450; // MyMemory's practical per-request length limit

async function translateChunk(text: string): Promise<string> {
  if (!text.trim()) return text;
  const url = `${MYMEMORY_URL}?q=${encodeURIComponent(text)}&langpair=hi|en`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = (await res.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
  // Quota and error notices arrive as "translated" text with a non-200 status.
  if (data.responseStatus && Number(data.responseStatus) !== 200) throw new Error(`MyMemory status ${data.responseStatus}`);
  if (!data.responseData?.translatedText) throw new Error("MyMemory: empty response");
  return data.responseData.translatedText;
}

/** Splits long plain text into MyMemory-sized chunks on sentence/space
 * boundaries so meaning isn't cut mid-word. */
function chunkText(text: string): string[] {
  if (text.length <= MAX_CHUNK) return [text];
  const chunks: string[] = [];
  let rest = text;
  while (rest.length > MAX_CHUNK) {
    let cut = rest.lastIndexOf("।", MAX_CHUNK);
    if (cut < MAX_CHUNK * 0.4) cut = rest.lastIndexOf(" ", MAX_CHUNK);
    if (cut < 1) cut = MAX_CHUNK;
    chunks.push(rest.slice(0, cut + 1));
    rest = rest.slice(cut + 1);
  }
  if (rest) chunks.push(rest);
  return chunks;
}

async function translatePlainText(text: string): Promise<string> {
  const chunks = chunkText(text);
  const translated = await Promise.all(chunks.map(translateChunk));
  return translated.join(" ");
}

/** Translates an HTML string while preserving its tags: splits on tag
 * boundaries, sends only the text runs between tags to the translator, and
 * reassembles. Keeps links, headings, bold/italic etc. intact. */
async function translateHtml(html: string): Promise<string> {
  const parts = html.split(/(<[^>]+>)/g);
  const translatedParts = await Promise.all(
    parts.map(async (part) => (part.startsWith("<") || !part.trim() ? part : translatePlainText(part)))
  );
  return translatedParts.join("");
}

// The two helpers below THROW on failure. They run inside unstable_cache, which
// stores return values but not errors, so a failed translation is retried later
// instead of being cached as Hindi for 30 days. Callers fall back outside it.
async function strictHiToEn(text: string): Promise<string> {
  if (!text || !text.trim()) return text;
  return decodeEntities(await translatePlainText(text));
}

async function strictHtmlHiToEn(html: string): Promise<string> {
  if (!html || !html.trim()) return html;
  return translateHtml(html);
}

/** True if the text contains any Devanagari-script characters — used to
 * skip translation work (and the API call) for titles that are already
 * in English, such as rows recorded from the external feeds before the
 * feed switch vs. after it. */
export function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

/**
 * Cached English translation of a native article's title/excerpt/content —
 * computed once per article version (keyed by id + updatedAt) rather than
 * on every page view, since every reader now sees the English version and
 * the underlying translation API has a modest daily quota. An edit to the
 * article bumps `updatedAt`, which naturally busts this cache.
 */
const cachedArticleTranslation = unstable_cache(
  async (
    _articleId: number,
    _updatedAtMs: number,
    title: string,
    excerpt: string | null,
    contentHtml: string,
    seoTitle: string | null = null,
    seoDescription: string | null = null
  ): Promise<{
    title: string;
    excerpt: string | null;
    contentHtml: string;
    seoTitle: string | null;
    seoDescription: string | null;
  }> => {
    const [tTitle, tExcerpt, tContent, tSeoTitle, tSeoDescription] = await Promise.all([
      strictHiToEn(title),
      excerpt ? strictHiToEn(excerpt) : Promise.resolve(null),
      strictHtmlHiToEn(contentHtml),
      // seoTitle/seoDescription are admin-entered and may already be in
      // English (or empty) — only pay for a translation call when they
      // actually contain Hindi, same guard as the external-stats titles.
      seoTitle && containsDevanagari(seoTitle) ? strictHiToEn(seoTitle) : Promise.resolve(seoTitle),
      seoDescription && containsDevanagari(seoDescription)
        ? strictHiToEn(seoDescription)
        : Promise.resolve(seoDescription),
    ]);
    return { title: tTitle, excerpt: tExcerpt, contentHtml: tContent, seoTitle: tSeoTitle, seoDescription: tSeoDescription };
  },
  ["article-translation-v2-strict"],
  { revalidate: 60 * 60 * 24 * 30 }
);

/**
 * Lighter-weight sibling of getCachedArticleTranslation for list/card
 * contexts (homepage, category pages, search, tags, bookmarks, RSS) —
 * title + excerpt only, no article body. Every native-article listing
 * anywhere on the site runs its rows through this (see
 * translateCardRows in src/lib/data/articles.ts) so a reader never sees
 * a raw Hindi headline, cached per article so the translation API is
 * only ever hit once per article, not once per page view.
 */
const cachedCardTranslation = unstable_cache(
  async (
    _articleId: number,
    title: string,
    excerpt: string | null
  ): Promise<{ title: string; excerpt: string | null }> => {
    const [tTitle, tExcerpt] = await Promise.all([
      strictHiToEn(title),
      excerpt ? strictHiToEn(excerpt) : Promise.resolve(null),
    ]);
    return { title: tTitle, excerpt: tExcerpt };
  },
  ["article-card-translation-v1-strict"],
  { revalidate: 60 * 60 * 24 * 30 }
);

/**
 * Cached translation for an external (syndicated-feed) item's title, keyed
 * by its link since these items have no row/id of their own (see
 * recordExternalClick in lib/data/metrics.ts). Covers "Most Visited" /
 * "Most Viral" leaderboard rows recorded back when the external feeds were
 * still Hindi-language (BBC Hindi, Amar Ujala, NDTV Khabar) — new rows
 * recorded from the current English feeds are already in English and skip
 * this entirely (see containsDevanagari above).
 */
const cachedExternalTitle = unstable_cache(
  async (_link: string, title: string): Promise<string> => strictHiToEn(title),
  ["external-title-translation-v1-strict"],
  { revalidate: 60 * 60 * 24 * 30 }
);

/**
 * Same as getCachedExternalTitleTranslation, for an external item's
 * description/summary — kept separate since not every item has one and the
 * two are fetched independently.
 */
const cachedExternalDescription = unstable_cache(
  async (_link: string, description: string): Promise<string> => strictHiToEn(description),
  ["external-description-translation-v1-strict"],
  { revalidate: 60 * 60 * 24 * 30 }
);

/** Uncached translation that falls back to the original text on failure. */
export async function translateHiToEn(text: string, isHtml: boolean): Promise<string> {
  try {
    return await (isHtml ? strictHtmlHiToEn(text) : strictHiToEn(text));
  } catch {
    return text;
  }
}

// Public versions: fall back to the original text when translation fails, so
// pages never error. Headline listings hide anything still in Hindi.
export async function getCachedArticleTranslation(
  articleId: number,
  updatedAtMs: number,
  title: string,
  excerpt: string | null,
  contentHtml: string,
  seoTitle: string | null = null,
  seoDescription: string | null = null
) {
  try {
    return await cachedArticleTranslation(articleId, updatedAtMs, title, excerpt, contentHtml, seoTitle, seoDescription);
  } catch {
    return { title, excerpt, contentHtml, seoTitle, seoDescription };
  }
}

export async function getCachedCardTranslation(articleId: number, title: string, excerpt: string | null) {
  try {
    return await cachedCardTranslation(articleId, title, excerpt);
  } catch {
    return { title, excerpt };
  }
}

export async function getCachedExternalTitleTranslation(link: string, title: string) {
  return cachedExternalTitle(link, title).catch(() => title);
}

export async function getCachedExternalDescriptionTranslation(link: string, description: string) {
  return cachedExternalDescription(link, description).catch(() => description);
}
