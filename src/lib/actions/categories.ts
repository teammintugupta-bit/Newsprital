"use server";
import { db } from "@/lib/db";
import { categories, tags, articles } from "@/lib/db/schema";
import { eq, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import slugify from "slugify";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

async function requireEditor() {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!role || !["editor", "administrator", "super-administrator"].includes(role)) {
    throw new Error("UNAUTHORIZED");
  }
}

const categorySchema = z.object({
  nameEn: z.string().min(1),
  type: z.enum(["category", "state"]).default("category"),
  color: z.string().optional(),
  description: z.string().optional(),
  order: z.coerce.number().default(0),
});

export async function upsertCategory(id: number | null, input: z.infer<typeof categorySchema>) {
  try {
    await requireEditor();
    const data = categorySchema.parse(input);
    const slug = slugify(data.nameEn, { lower: true, strict: true });
    // The database's name_hi column is still NOT NULL from before the
    // site's English-only rebrand, and nothing reads it anymore — rather
    // than a production migration to drop/relax that column, every new or
    // edited category just carries its English name into both columns so
    // admins are never asked for a "Hindi name" they'd have no use for.
    const row = { ...data, nameHi: data.nameEn };

    if (id) {
      await db.update(categories).set({ ...row, slug }).where(eq(categories.id, id));
    } else {
      await db.insert(categories).values({ ...row, slug });
    }
    revalidatePath("/admin/categories");
    // The nav/footer category list is rendered once in the shared public
    // layout and reused on every route beneath it (/, /category/*, /videos,
    // /gallery, /horoscope, ...). Revalidating just "/" only refreshes the
    // homepage's own cache entry — every other cached route keeps showing
    // the old category list until it separately expires. Revalidating the
    // layout invalidates all of them at once.
    revalidatePath("/", "layout");
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Failed to save category" };
  }
}

export async function deleteCategory(id: number) {
  try {
    await requireEditor();

    // Every public query (homepage, search, category/tag pages, permalinks)
    // inner-joins articles to categories, so an article left pointing at a
    // deleted category silently vanishes everywhere on the site — while
    // still showing "Published" in admin screens that don't join categories
    // (e.g. the dashboard's recent-articles widget). Block the delete
    // instead of letting that happen invisibly.
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(articles)
      .where(or(eq(articles.categoryId, id), eq(articles.stateCategoryId, id)));

    if (count > 0) {
      return {
        ok: false as const,
        error: `Cannot delete: ${count} article(s) still use this category. Move them to another category first.`,
      };
    }

    await db.delete(categories).where(eq(categories.id, id));
    revalidatePath("/admin/categories");
    // Same reasoning as upsertCategory: without this, a deleted category
    // keeps showing in the header/footer nav on every public page except
    // /admin/categories itself, since those pages' cached output is never
    // told the data changed.
    revalidatePath("/", "layout");
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Failed to delete category" };
  }
}

export async function createTag(name: string) {
  try {
    await requireEditor();
    await db.insert(tags).values({ name, slug: slugify(name, { lower: true, strict: true }) });
    revalidatePath("/admin/tags");
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Failed to create tag" };
  }
}

export async function deleteTag(id: number) {
  try {
    await requireEditor();
    await db.delete(tags).where(eq(tags.id, id));
    revalidatePath("/admin/tags");
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Failed to delete tag" };
  }
}
