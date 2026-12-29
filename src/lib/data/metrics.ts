import "server-only";
import { db } from "@/lib/db";
import { siteCounters, externalArticleStats } from "@/lib/db/schema";
import { and, eq, desc, gt, isNotNull, sql } from "drizzle-orm";
import { containsDevanagari, getCachedExternalTitleTranslation } from "@/lib/translate";
import { decodeEntities } from "@/lib/utils/entities";

const TOTAL_VISITS_KEY = "total_visits";

/** Atomically increments the site-wide visit counter and returns the new total. */
export async function incrementSiteVisits(): Promise<number> {
  await db
    .insert(siteCounters)
    .values({ key: TOTAL_VISITS_KEY, value: 1 })
    .onDuplicateKeyUpdate({ set: { value: sql`${siteCounters.value} + 1` } });
  const [row] = await db.select().from(siteCounters).where(eq(siteCounters.key, TOTAL_VISITS_KEY)).limit(1);
  return row?.value ?? 0;
}

export async function getSiteVisits(): Promise<number> {
  const [row] = await db.select().from(siteCounters).where(eq(siteCounters.key, TOTAL_VISITS_KEY)).limit(1);
  return row?.value ?? 0;
}

export type ExternalClickInput = {
  link: string;
  title: string;
  sourceName?: string | null;
  imageUrl?: string | null;
};

/** Records a click-through on a syndicated (external-feed) item, used to
 * rank "most visited" / "most viral" sections — these items have no row of
 * their own in `articles`, so engagement is tracked by link instead. */
export async function recordExternalClick(input: ExternalClickInput): Promise<void> {
  if (!input.link || !input.title) return;
  await db
    .insert(externalArticleStats)
    .values({
      link: input.link,
      title: input.title.slice(0, 500),
      sourceName: input.sourceName?.slice(0, 100) ?? null,
      imageUrl: input.imageUrl?.slice(0, 600) ?? null,
      clickCount: 1,
    })
    .onDuplicateKeyUpdate({
      set: {
        clickCount: sql`${externalArticleStats.clickCount} + 1`,
        title: input.title.slice(0, 500),
        sourceName: input.sourceName?.slice(0, 100) ?? null,
        imageUrl: input.imageUrl?.slice(0, 600) ?? null,
      },
    });
}

export type ExternalStatItem = {
  link: string;
  title: string;
  sourceName: string | null;
  imageUrl: string | null;
  clickCount: number;
};

/** Source-name labels recorded back when the external feeds were still
 * Hindi-language (BBC Hindi, Amar Ujala, NDTV Khabar) — these are a fixed,
 * known set of strings (not free text), so they're normalized directly
 * rather than run through the translation API. */
const LEGACY_SOURCE_NAMES: Record<string, string> = {
  "BBC हिंदी": "BBC News",
  "अमर उजाला": "Amar Ujala",
  "NDTV खबर": "NDTV",
};

/** Translates any stat rows left over from when the external feeds were
 * still Hindi-language (see containsDevanagari) so the "Most Visited" /
 * "Most Viral" leaderboards never show a raw Hindi headline now that the
 * site is English-only. Rows from the current English feeds already have
 * an English title and pass through untouched. */
async function translateExternalStatTitles(rows: ExternalStatItem[]): Promise<ExternalStatItem[]> {
  const translated = await Promise.all(
    rows.map(async (row) => {
      const sourceName = row.sourceName && LEGACY_SOURCE_NAMES[row.sourceName] ? LEGACY_SOURCE_NAMES[row.sourceName] : row.sourceName;
      if (!containsDevanagari(row.title)) return { ...row, title: decodeEntities(row.title), sourceName };
      const title = await getCachedExternalTitleTranslation(row.link, row.title);
      return { ...row, title, sourceName };
    })
  );
  return translated.filter((row) => !containsDevanagari(row.title));
}

/** All-time leaderboard by clicks ("Most Visited"). */
export async function getMostVisitedExternal(limit = 8): Promise<ExternalStatItem[]> {
  const rows = await db
    .select({
      link: externalArticleStats.link,
      title: externalArticleStats.title,
      sourceName: externalArticleStats.sourceName,
      imageUrl: externalArticleStats.imageUrl,
      clickCount: externalArticleStats.clickCount,
    })
    .from(externalArticleStats)
    // Older rows recorded before the feed itself started excluding
    // image-less items can still have a null/blank imageUrl — keep this
    // leaderboard limited to items that actually have a photo to show.
    .where(and(isNotNull(externalArticleStats.imageUrl), sql`${externalArticleStats.imageUrl} != ''`))
    .orderBy(desc(externalArticleStats.clickCount))
    .limit(limit * 3);
  return (await translateExternalStatTitles(rows)).slice(0, limit);
}

/** Clicked recently AND ranked by clicks ("Most Viral"): a
 * narrower, time-boxed version of the leaderboard above so it reflects
 * what's hot right now rather than an all-time standings table. */
export async function getMostViralExternal(limit = 8, windowHours = 48): Promise<ExternalStatItem[]> {
  const cutoff = new Date(Date.now() - windowHours * 60 * 60 * 1000);
  const rows = await db
    .select({
      link: externalArticleStats.link,
      title: externalArticleStats.title,
      sourceName: externalArticleStats.sourceName,
      imageUrl: externalArticleStats.imageUrl,
      clickCount: externalArticleStats.clickCount,
    })
    .from(externalArticleStats)
    .where(
      and(
        gt(externalArticleStats.lastClickedAt, cutoff),
        isNotNull(externalArticleStats.imageUrl),
        sql`${externalArticleStats.imageUrl} != ''`
      )
    )
    .orderBy(desc(externalArticleStats.clickCount))
    .limit(limit * 3);
  return (await translateExternalStatTitles(rows)).slice(0, limit);
}
