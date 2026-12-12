"use server";
import { db } from "@/lib/db";
import { bookmarks } from "@/lib/db/schema";
import { auth } from "@/lib/auth/config";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type BookmarkResult = { ok: true; bookmarked: boolean } | { ok: false; error: string };

/** Toggles a signed-in reader's bookmark on an article; used by the save
 * button on the article page and the "/account/bookmarks" list. */
export async function toggleBookmark(articleId: number, articlePath?: string): Promise<BookmarkResult> {
  const session = await auth();
  const rawId = (session?.user as { id?: string } | undefined)?.id;
  const userId = rawId ? Number(rawId) : null;
  if (!userId) return { ok: false, error: "लॉगिन आवश्यक है" };

  const [existing] = await db
    .select({ articleId: bookmarks.articleId })
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId)))
    .limit(1);

  if (existing) {
    await db.delete(bookmarks).where(and(eq(bookmarks.userId, userId), eq(bookmarks.articleId, articleId)));
    if (articlePath) revalidatePath(articlePath);
    revalidatePath("/account/bookmarks");
    return { ok: true, bookmarked: false };
  }

  await db.insert(bookmarks).values({ userId, articleId });
  if (articlePath) revalidatePath(articlePath);
  revalidatePath("/account/bookmarks");
  return { ok: true, bookmarked: true };
}
