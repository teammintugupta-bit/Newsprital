import "server-only";
import { db } from "@/lib/db";
import { advertisements } from "@/lib/db/schema";
import { and, eq, or, isNull, lte, gte, sql } from "drizzle-orm";

export type PlacementSlot =
  | "homepage_top"
  | "homepage_sidebar"
  | "article_inline"
  | "article_sidebar"
  | "category_top"
  | "footer";

export type ActiveAd = {
  id: number;
  name: string;
  imageUrl: string | null;
  linkUrl: string | null;
  htmlSnippet: string | null;
};

/**
 * Picks one eligible ad for a slot (active, and within its optional
 * start/end date window), chosen at random among matches so several ads in
 * the same slot rotate across page views instead of one monopolizing it.
 * Also fires off an impression-count increment for whichever ad is chosen —
 * fire-and-forget is fine here (an occasional lost increment under a crash
 * doesn't matter for a simple view counter), unlike the breaking-news push
 * send, which had to be awaited because it does more than bump a number.
 * Returns null when nothing is configured for the slot, so callers can just
 * render nothing rather than show an empty ad box to readers.
 */
export async function getActiveAd(slot: PlacementSlot): Promise<ActiveAd | null> {
  const now = new Date();
  const eligible = await db
    .select({
      id: advertisements.id,
      name: advertisements.name,
      imageUrl: advertisements.imageUrl,
      linkUrl: advertisements.linkUrl,
      htmlSnippet: advertisements.htmlSnippet,
    })
    .from(advertisements)
    .where(
      and(
        eq(advertisements.placementSlot, slot),
        eq(advertisements.isActive, true),
        or(isNull(advertisements.startDate), lte(advertisements.startDate, now)),
        or(isNull(advertisements.endDate), gte(advertisements.endDate, now))
      )
    );

  if (eligible.length === 0) return null;

  const chosen = eligible[Math.floor(Math.random() * eligible.length)];

  // Awaited rather than fire-and-forget: this runs inside a Server
  // Component's render, and Vercel can freeze a serverless function as soon
  // as its response finishes streaming, which could cut an un-awaited write
  // off mid-flight. A failure here is still non-fatal to rendering the ad.
  try {
    await db
      .update(advertisements)
      .set({ impressions: sql`${advertisements.impressions} + 1` })
      .where(eq(advertisements.id, chosen.id));
  } catch (err) {
    console.error("[ads] impression increment failed:", err);
  }

  return chosen;
}

export async function recordAdClick(adId: number): Promise<void> {
  await db
    .update(advertisements)
    .set({ clicks: sql`${advertisements.clicks} + 1` })
    .where(eq(advertisements.id, adId));
}
