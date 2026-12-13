import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { nanoid } from "nanoid";
import sharp from "sharp";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import type { RoleSlug } from "@/lib/auth/permissions";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

// Vercel's serverless functions run on a read-only (or at best ephemeral,
// per-invocation) filesystem, so writing to public/uploads works for local
// dev and a self-hosted VM (Path A) but silently loses files on Vercel.
// When BLOB_READ_WRITE_TOKEN is set (Vercel Blob is provisioned), uploads
// go there instead; otherwise this falls back to local disk unchanged.
const useBlobStorage = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function storeFile(fileName: string, bytes: Buffer, contentType: string): Promise<string> {
  if (useBlobStorage) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`uploads/${fileName}`, bytes, {
      access: "public",
      contentType,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return blob.url;
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, fileName), bytes);
  return `/uploads/${fileName}`;
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!session?.user || !role || !["reporter", "editor", "administrator", "super-administrator"].includes(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  // Vercel rejects request bodies over ~4.5MB at the platform level before
  // this code even runs, but that failure is opaque to the client (just a
  // network error) — check a sane cap here too so a clear message gets back
  // to the browser instead of a silent "upload failed."
  if (file.size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 15MB)" }, { status: 413 });
  }

  const isImage = file.type.startsWith("image/");
  const bytes = Buffer.from(await file.arrayBuffer());

  const id = nanoid(10);
  let fileName = `${id}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
  let width: number | null = null;
  let height: number | null = null;
  let finalBytes = bytes;
  let contentType = file.type;

  try {
    if (isImage) {
      // Re-encode to WebP for consistent, optimized delivery (SEO & performance).
      const img = sharp(bytes);
      const meta = await img.metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
      fileName = fileName.replace(/\.[^.]+$/, "") + ".webp";
      finalBytes = await img.webp({ quality: 82 }).toBuffer();
      contentType = "image/webp";
    }
  } catch (err) {
    console.error("[media/upload] image processing failed:", err);
    return NextResponse.json({ error: "Could not process this image" }, { status: 422 });
  }

  let url: string;
  try {
    url = await storeFile(fileName, finalBytes, contentType);
  } catch (err) {
    console.error("[media/upload] storage failed (blob:", useBlobStorage, "):", err);
    return NextResponse.json({ error: "File storage failed" }, { status: 502 });
  }

  try {
    const [result] = await db.insert(media).values({
      fileName,
      path: useBlobStorage ? url : path.join(UPLOAD_DIR, fileName),
      url,
      mimeType: isImage ? "image/webp" : file.type,
      type: isImage ? "image" : file.type.startsWith("video/") ? "video" : "document",
      size: finalBytes.length,
      width,
      height,
      uploadedBy: Number((session.user as { id: string }).id),
    });
    const insertId = (result as unknown as { insertId: number }).insertId;
    return NextResponse.json({ id: insertId, url, width, height });
  } catch (err) {
    console.error("[media/upload] db insert failed:", err);
    return NextResponse.json({ error: "Saved file but failed to record it" }, { status: 500 });
  }
}
