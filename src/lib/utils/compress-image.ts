"use client";

// Phone cameras routinely produce 3-10MB photos. Vercel's serverless
// functions reject request bodies over ~4.5MB at the platform level
// (before our code even runs), and on a slow mobile connection a multi-MB
// upload can simply time out. Downscaling + recompressing in the browser
// before the network request fixes both: smaller payload, faster upload.
export async function compressImageForUpload(
  file: File,
  opts: { maxDimension?: number; quality?: number } = {}
): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") return file;

  const { maxDimension = 1600, quality = 0.8 } = opts;

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file; // decoding failed (e.g. unsupported format) — upload as-is

  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality)
  );
  if (!blob || blob.size >= file.size) return file; // compression didn't help — keep original

  const newName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], newName, { type: "image/jpeg" });
}
