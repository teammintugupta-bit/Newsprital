import "server-only";
import { db } from "@/lib/db";
import { categories, settings, homepageSections, advertisements, articles } from "@/lib/db/schema";
import { and, eq, asc, sql } from "drizzle-orm";
import { HOMEPAGE_LAYOUT_STYLES, type HomepageLayoutStyle } from "@/components/public/homepage/types";

export async function getNavCategories() {
  return db
    .select()
    .from(categories)
    .where(and(eq(categories.type, "category"), eq(categories.isActive, true), eq(categories.showInMenu, true)))
    .orderBy(asc(categories.order));
}

export async function getStateCategories() {
  return db
    .select()
    .from(categories)
    .where(and(eq(categories.type, "state"), eq(categories.isActive, true)))
    .orderBy(asc(categories.nameEn));
}

export async function getSiteSettings() {
  const rows = await db.select().from(settings);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value ?? "";
  return map;
}

/** Which of the 4 homepage hero-area styles is live, set from
 * /admin/homepage. Defaults to "classic" (today's layout) for a missing or
 * unrecognized value, so a bad/old setting value can never break the page. */
export async function getHomepageLayoutStyle(): Promise<HomepageLayoutStyle> {
  const [row] = await db.select().from(settings).where(eq(settings.key, "homepage_layout_style")).limit(1);
  const value = row?.value;
  const valid = HOMEPAGE_LAYOUT_STYLES.some((s) => s.value === value);
  return valid ? (value as HomepageLayoutStyle) : "classic";
}

export async function getHomepageSections() {
  return db
    .select()
    .from(homepageSections)
    .where(eq(homepageSections.isActive, true))
    .orderBy(asc(homepageSections.order));
}

/** Admin use: includes hidden sections too, so they can be toggled back on. */
export async function getAllHomepageSectionsForAdmin() {
  return db.select().from(homepageSections).orderBy(asc(homepageSections.order));
}

export async function getActiveAd(slot: string) {
  const [ad] = await db
    .select()
    .from(advertisements)
    .where(and(eq(advertisements.placementSlot, slot as "homepage_top"), eq(advertisements.isActive, true)))
    .limit(1);
  return ad ?? null;
}

/** Real, live counts for marketing/landing-page use — never hardcode these. */
export async function getSiteStats() {
  const [[articleRow], categoryCount, stateCount] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)` })
      .from(articles)
      .where(eq(articles.status, "published")),
    db
      .select({ count: sql<number>`count(*)` })
      .from(categories)
      .where(and(eq(categories.type, "category"), eq(categories.isActive, true))),
    db
      .select({ count: sql<number>`count(*)` })
      .from(categories)
      .where(and(eq(categories.type, "state"), eq(categories.isActive, true))),
  ]);
  return {
    publishedArticles: Number(articleRow?.count ?? 0),
    categories: Number(categoryCount[0]?.count ?? 0),
    states: Number(stateCount[0]?.count ?? 0),
  };
}
