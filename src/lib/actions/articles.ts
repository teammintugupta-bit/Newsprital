"use server";
import { db } from "@/lib/db";
import { articles, articleTags, articleRevisions, activityLogs, tags } from "@/lib/db/schema";
import { auth } from "@/lib/auth/config";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import slugify from "slugify";
import { nanoid } from "nanoid";
import type { RoleSlug } from "@/lib/auth/permissions";
import { sendBreakingNewsPush } from "@/lib/push";
import { translateHiToEn } from "@/lib/translate";

// Fires a push notification the moment a breaking article goes live for the
// first time. Awaited (not fire-and-forget) at every call site below: on
// Vercel the serverless function can be frozen right after a server action
// returns, which would cut an un-awaited background send off mid-flight.
// Errors are still swallowed here (sendBreakingNewsPush already handles
// per-subscriber failures internally) so a push problem never fails the
// actual publish. Native (Hindi-authored) titles/excerpts are translated
// on the fly here, same as every other reader-facing surface on the site —
// subscribers only ever see English push copy.
async function notifyIfBreaking(opts: { isBreaking: boolean; becamePublished: boolean; title: string; slug: string; excerpt?: string | null; language?: string }) {
  if (!opts.isBreaking || !opts.becamePublished) return;
  try {
    // Paid posts never go out as breaking-news alerts.
    const paid = await db
      .select({ id: tags.id })
      .from(articles)
      .innerJoin(articleTags, eq(articleTags.articleId, articles.id))
      .innerJoin(tags, eq(tags.id, articleTags.tagId))
      .where(and(eq(articles.slug, opts.slug), eq(tags.slug, "sponsored")))
      .limit(1);
    if (paid.length) return;
    const isEnglish = opts.language === "en";
    const title = isEnglish ? opts.title : await translateHiToEn(opts.title, false);
    const excerpt = opts.excerpt ? (isEnglish ? opts.excerpt : await translateHiToEn(opts.excerpt, false)) : null;
    await sendBreakingNewsPush({
      title: "Breaking News: " + title,
      body: excerpt || "Tap to read the full story",
      url: `${process.env.APP_URL ?? ""}/article/${opts.slug}`,
    });
  } catch (err) {
    console.error("[push] breaking-news notify failed:", err);
  }
}

const articleSchema = z.object({
  title: z.string().min(5),
  excerpt: z.string().optional(),
  contentHtml: z.string().min(1),
  featuredImageId: z.coerce.number().optional().nullable(),
  categoryId: z.coerce.number(),
  stateCategoryId: z.coerce.number().optional().nullable(),
  tagIds: z.array(z.coerce.number()).optional().default([]),
  status: z.enum(["draft", "pending_review", "approved", "scheduled", "published", "archived", "rejected"]),
  isFeatured: z.boolean().optional().default(false),
  isBreaking: z.boolean().optional().default(false),
  isTrending: z.boolean().optional().default(false),
  isPremium: z.boolean().optional().default(false),
  isEditorial: z.boolean().optional().default(false),
  articleType: z.enum(["news", "video", "gallery", "editorial"]).default("news"),
  videoUrl: z.string().optional().nullable(),
  scheduledAt: z.string().optional().nullable(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

export type ArticleInput = z.infer<typeof articleSchema>;
export type ActionResult = { ok: true; id?: number; message?: string } | { ok: false; error: string };

function wordsToMinutes(html: string) {
  const text = html.replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

async function requireEditorSession() {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!session?.user || !role || !["reporter", "editor", "administrator", "super-administrator"].includes(role)) {
    throw new Error("UNAUTHORIZED");
  }
  return { userId: Number((session.user as { id: string }).id), role };
}

export async function createArticle(input: ArticleInput): Promise<ActionResult> {
  try {
    const { userId, role } = await requireEditorSession();
    const data = articleSchema.parse(input);

    // Reporters can only submit for review, not publish directly.
    const status = role === "reporter" && data.status === "published" ? "pending_review" : data.status;

    const slug = `${slugify(data.title, { lower: true, strict: true, locale: "en" }) || "article"}-${nanoid(6)}`;

    const [result] = await db.insert(articles).values({
      title: data.title,
      slug,
      // Every article created through the admin panel from here on is
      // authored directly in English (the site's whole editorial workflow
      // moved to English-only) — flagging it "en" up front means the
      // reader-facing translation pipeline (translateCardRows,
      // getCachedArticleTranslation) correctly skips it instead of running
      // already-English text back through a Hindi->English translator.
      // Older native articles keep their original "hi" default and still
      // get translated for display, untouched by this change.
      language: "en",
      excerpt: data.excerpt,
      content: JSON.stringify({ html: data.contentHtml }),
      contentHtml: data.contentHtml,
      featuredImageId: data.featuredImageId ?? null,
      authorId: userId,
      editorId: ["editor", "administrator", "super-administrator"].includes(role) ? userId : null,
      categoryId: data.categoryId,
      stateCategoryId: data.stateCategoryId ?? null,
      status,
      isFeatured: data.isFeatured,
      isBreaking: data.isBreaking,
      isTrending: data.isTrending,
      isPremium: data.isPremium,
      isEditorial: data.isEditorial,
      articleType: data.articleType,
      videoUrl: data.videoUrl,
      readingTimeMinutes: wordsToMinutes(data.contentHtml),
      publishedAt: status === "published" ? new Date() : null,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      seoTitle: data.seoTitle || data.title,
      seoDescription: data.seoDescription || data.excerpt,
    });

    const articleId = (result as unknown as { insertId: number }).insertId;

    for (const tagId of data.tagIds) {
      await db.insert(articleTags).values({ articleId, tagId });
    }

    await db.insert(activityLogs).values({
      userId,
      action: "article.create",
      subjectType: "article",
      subjectId: String(articleId),
      description: `Created article "${data.title}"`,
    });

    revalidatePath("/admin/articles");
    revalidatePath("/");
    revalidatePath(`/article/${slug}`);
    revalidatePath("/search");

    await notifyIfBreaking({
      isBreaking: data.isBreaking,
      becamePublished: status === "published",
      title: data.title,
      slug,
      excerpt: data.excerpt,
      language: "en",
    });

    return { ok: true, id: articleId };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Not authorized" };
    console.error(e);
    return { ok: false, error: "Failed to create article" };
  }
}

export async function updateArticle(id: number, input: ArticleInput): Promise<ActionResult> {
  try {
    const { userId, role } = await requireEditorSession();
    const data = articleSchema.parse(input);

    const [existing] = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    if (!existing) return { ok: false, error: "Article not found" };

    // A reporter can't self-publish a new escalation to "published" — that
    // still needs review. But if the article was already published (an
    // editor approved it earlier), the reporter editing it afterwards
    // (e.g. fixing a typo or its category) must not silently un-publish it.
    const status =
      role === "reporter" && data.status === "published" && existing.status !== "published"
        ? "pending_review"
        : data.status;

    // Reporters may only edit their own drafts/pending articles.
    if (role === "reporter" && existing.authorId !== userId) {
      return { ok: false, error: "Not authorized to edit this article" };
    }

    await db.insert(articleRevisions).values({
      articleId: id,
      editedBy: userId,
      title: existing.title,
      content: existing.content,
      changeSummary: "Auto-saved revision before update",
    });

    await db
      .update(articles)
      .set({
        title: data.title,
        excerpt: data.excerpt,
        content: JSON.stringify({ html: data.contentHtml }),
        contentHtml: data.contentHtml,
        featuredImageId: data.featuredImageId ?? null,
        categoryId: data.categoryId,
        stateCategoryId: data.stateCategoryId ?? null,
        status,
        isFeatured: data.isFeatured,
        isBreaking: data.isBreaking,
        isTrending: data.isTrending,
        isPremium: data.isPremium,
        isEditorial: data.isEditorial,
        articleType: data.articleType,
        videoUrl: data.videoUrl,
        readingTimeMinutes: wordsToMinutes(data.contentHtml),
        editorId: ["editor", "administrator", "super-administrator"].includes(role) ? userId : existing.editorId,
        publishedAt: status === "published" && !existing.publishedAt ? new Date() : existing.publishedAt,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        seoTitle: data.seoTitle || data.title,
        seoDescription: data.seoDescription || data.excerpt,
      })
      .where(eq(articles.id, id));

    await db.delete(articleTags).where(eq(articleTags.articleId, id));
    for (const tagId of data.tagIds) {
      await db.insert(articleTags).values({ articleId: id, tagId });
    }

    await db.insert(activityLogs).values({
      userId,
      action: "article.update",
      subjectType: "article",
      subjectId: String(id),
      description: `Updated article "${data.title}"`,
    });

    revalidatePath("/admin/articles");
    revalidatePath(`/admin/articles/${id}`);
    revalidatePath("/");
    revalidatePath(`/article/${existing.slug}`);
    revalidatePath("/search");

    await notifyIfBreaking({
      isBreaking: data.isBreaking,
      becamePublished: status === "published" && !existing.publishedAt,
      title: data.title,
      slug: existing.slug,
      excerpt: data.excerpt,
    });

    return { ok: true, id };
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") return { ok: false, error: "Not authorized" };
    console.error(e);
    return { ok: false, error: "Failed to update article" };
  }
}

export async function deleteArticle(id: number): Promise<ActionResult> {
  try {
    const { userId, role } = await requireEditorSession();
    if (!["editor", "administrator", "super-administrator"].includes(role)) {
      return { ok: false, error: "Not authorized to delete" };
    }
    await db.delete(articleTags).where(eq(articleTags.articleId, id));
    await db.delete(articles).where(eq(articles.id, id));
    await db.insert(activityLogs).values({
      userId,
      action: "article.delete",
      subjectType: "article",
      subjectId: String(id),
      description: `Deleted article #${id}`,
    });
    revalidatePath("/admin/articles");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to delete article" };
  }
}

export async function quickChangeStatus(id: number, status: ArticleInput["status"]): Promise<ActionResult> {
  try {
    const { userId, role } = await requireEditorSession();
    if (!["editor", "administrator", "super-administrator"].includes(role)) {
      return { ok: false, error: "Not authorized" };
    }

    const [existing] = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    if (!existing) return { ok: false, error: "Article not found" };

    await db
      .update(articles)
      .set({ status, publishedAt: status === "published" ? new Date() : undefined })
      .where(eq(articles.id, id));
    await db.insert(activityLogs).values({
      userId,
      action: "article.status_change",
      subjectType: "article",
      subjectId: String(id),
      description: `Changed status to ${status}`,
    });
    revalidatePath("/admin/articles");
    revalidatePath("/");
    revalidatePath(`/article/${existing.slug}`);
    revalidatePath("/search");

    await notifyIfBreaking({
      isBreaking: existing.isBreaking,
      becamePublished: status === "published" && !existing.publishedAt,
      title: existing.title,
      slug: existing.slug,
      excerpt: existing.excerpt,
    });

    return { ok: true };
  } catch {
    return { ok: false, error: "Failed" };
  }
}
