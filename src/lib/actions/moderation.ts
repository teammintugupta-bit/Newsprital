"use server";
import { db } from "@/lib/db";
import { comments, advertisements, homepageSections, settings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

async function requireRole(allowed: RoleSlug[]) {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!role || !allowed.includes(role)) throw new Error("UNAUTHORIZED");
}

export async function moderateComment(id: number, status: "approved" | "spam" | "rejected") {
  try {
    await requireRole(["editor", "administrator", "super-administrator"]);
    await db.update(comments).set({ status }).where(eq(comments.id, id));
    revalidatePath("/admin/comments");
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
}

export async function toggleAd(id: number, isActive: boolean) {
  try {
    await requireRole(["administrator", "super-administrator"]);
    await db.update(advertisements).set({ isActive }).where(eq(advertisements.id, id));
    revalidatePath("/admin/ads");
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
}

export async function createAd(input: {
  name: string;
  placementSlot: string;
  imageUrl?: string;
  linkUrl?: string;
}) {
  try {
    await requireRole(["administrator", "super-administrator"]);
    await db.insert(advertisements).values({
      name: input.name,
      placementSlot: input.placementSlot as "homepage_top",
      imageUrl: input.imageUrl,
      linkUrl: input.linkUrl,
    });
    revalidatePath("/admin/ads");
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
}

export async function toggleHomepageSection(id: number, isActive: boolean) {
  try {
    await requireRole(["administrator", "super-administrator"]);
    await db.update(homepageSections).set({ isActive }).where(eq(homepageSections.id, id));
    revalidatePath("/admin/homepage");
    revalidatePath("/");
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
}

export async function reorderHomepageSection(id: number, order: number) {
  try {
    await requireRole(["administrator", "super-administrator"]);
    await db.update(homepageSections).set({ order }).where(eq(homepageSections.id, id));
    revalidatePath("/admin/homepage");
    revalidatePath("/");
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
}

export async function updateSetting(key: string, value: string) {
  try {
    await requireRole(["administrator", "super-administrator"]);
    await db
      .insert(settings)
      .values({ key, value })
      .onDuplicateKeyUpdate({ set: { value } });
    revalidatePath("/admin/settings");
    revalidatePath("/");
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
}
