import "server-only";
import { db } from "@/lib/db";
import { categories, settings, homepageSections, advertisements } from "@/lib/db/schema";
import { and, eq, asc } from "drizzle-orm";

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
    .orderBy(asc(categories.nameHi));
}

export async function getSiteSettings() {
  const rows = await db.select().from(settings);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value ?? "";
  return map;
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
