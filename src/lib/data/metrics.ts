import "server-only";
import { db } from "@/lib/db";
import { siteCounters, externalArticleStats } from "@/lib/db/schema";
import { and, eq, desc, gt, isNotNull, sql } from "drizzle-orm";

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

/** All-time leaderboard by clicks — "सबसे ज्यादा देखी गई" (most visited). */
export async function getMostVisitedExternal(limit = 8): Promise<ExternalStatItem[]> {
  return db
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
    .limit(limit);
}

/** Clicked recently AND ranked by clicks — "सबसे वायरल" (most viral): a
 * narrower, time-boxed version of the leaderboard above so it reflects
 * what's hot right now rather than an all-time standings table. */
export async function getMostViralExternal(limit = 8, windowHours = 48): Promise<ExternalStatItem[]> {
  const cutoff = new Date(Date.now() - windowHours * 60 * 60 * 1000);
  return db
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
    .limit(limit);
}
