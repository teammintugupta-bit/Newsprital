"use server";
import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

async function requireUploaderSession() {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!session?.user || !role || !["reporter", "editor", "administrator", "super-administrator"].includes(role)) {
    throw new Error("UNAUTHORIZED");
  }
  return { userId: Number((session.user as { id: string }).id) };
}

type MediaFromUrlResult =
  | { ok: true; id: number; url: string }
  | { ok: false; error: string };

/**
 * Records an already-hosted image (e.g. pasted from a free image host) as
 * a media row, without touching local disk or Vercel Blob — a working
 * path to attach a real featured image while Blob storage isn't
 * provisioned yet, since file uploads fall back to writing local disk,
 * which Vercel's read-only filesystem silently loses.
 */
export async function createMediaFromUrl(rawUrl: string, altText?: string): Promise<MediaFromUrlResult> {
  let userId: number;
  try {
    ({ userId } = await requireUploaderSession());
  } catch {
    return { ok: false, error: "Unauthorized" };
  }

  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "यह एक मान्य URL नहीं है" };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, error: "केवल http:// या https:// लिंक स्वीकार्य हैं" };
  }

  // Confirm the link actually resolves to an image before recording it —
  // a dead or non-image link would otherwise silently break every public
  // page that tries to render this article.
  let contentType = "";
  let contentLength = 0;
  try {
    let res = await fetch(trimmed, { method: "HEAD", redirect: "follow" });
    if (!res.ok || !res.headers.get("content-type")) {
      // Some hosts don't implement HEAD properly — fall back to a ranged GET.
      res = await fetch(trimmed, { method: "GET", headers: { Range: "bytes=0-0" }, redirect: "follow" });
    }
    if (!res.ok) return { ok: false, error: `लिंक खोलने में विफल (HTTP ${res.status})` };
    contentType = res.headers.get("content-type") ?? "";
    contentLength = Number(res.headers.get("content-length") ?? 0);
  } catch {
    return { ok: false, error: "लिंक तक नहीं पहुंचा जा सका" };
  }

  if (!contentType.startsWith("image/")) {
    return { ok: false, error: "यह लिंक एक इमेज नहीं है" };
  }

  const fileName = decodeURIComponent(parsed.pathname.split("/").pop() || "image") || "image";

  try {
    const [result] = await db.insert(media).values({
      fileName,
      path: trimmed,
      url: trimmed,
      mimeType: contentType.split(";")[0],
      type: "image",
      size: contentLength,
      altText: altText?.trim() || null,
      uploadedBy: userId,
    });
    const insertId = (result as unknown as { insertId: number }).insertId;
    return { ok: true, id: insertId, url: trimmed };
  } catch {
    return { ok: false, error: "सेव करने में विफल" };
  }
}
