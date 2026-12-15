"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, Loader2, Link as LinkIcon } from "lucide-react";
import { compressImageForUpload } from "@/lib/utils/compress-image";
import { createMediaFromUrl } from "@/lib/actions/media";

export function ImageUploadField({
  imageUrl,
  onChange,
}: {
  imageUrl: string | null;
  onChange: (id: number | null, url: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(imageUrl);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlValue, setUrlValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleUrlSubmit() {
    if (!urlValue.trim()) return;
    setError("");
    setUploading(true);
    try {
      const result = await createMediaFromUrl(urlValue);
      if (!result.ok) throw new Error(result.error);
      setPreview(result.url);
      onChange(result.id, result.url);
      setShowUrlInput(false);
      setUrlValue("");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "लिंक जोड़ने में विफल");
    } finally {
      setUploading(false);
    }
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const compressed = await compressImageForUpload(file);
      const fd = new FormData();
      fd.append("file", compressed);
      const res = await fetch("/api/admin/media/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const message = body?.detail ? `${body.error} — ${body.detail}` : body?.error || `HTTP ${res.status}`;
        throw new Error(message);
      }
      const data = await res.json();
      setPreview(data.url);
      onChange(data.id, data.url);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? `अपलोड विफल: ${err.message}`
          : "अपलोड विफल — दोबारा कोशिश करें"
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      {preview ? (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-ink-200 bg-ink-50">
          <Image src={preview} alt="Featured" fill className="object-cover" unoptimized />
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              onChange(null, null);
            }}
            className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full"
            aria-label="हटाएं"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full aspect-video rounded-lg border-2 border-dashed border-ink-200 flex flex-col items-center justify-center gap-2 text-ink-400 hover:border-brand-400 hover:text-brand-600 transition-colors disabled:opacity-60"
        >
          {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
          <span className="text-sm font-medium">{uploading ? "अपलोड हो रहा है..." : "फोटो चुनें या खींचें"}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div className="flex items-center gap-3">
        {preview && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="text-xs font-medium text-brand-600 hover:underline disabled:opacity-60"
          >
            {uploading ? "अपलोड हो रहा है..." : "बदलें"}
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowUrlInput((v) => !v)}
          disabled={uploading}
          className="text-xs font-medium text-ink-500 hover:text-brand-600 inline-flex items-center gap-1 disabled:opacity-60"
        >
          <LinkIcon className="w-3 h-3" />
          इमेज URL डालें
        </button>
      </div>
      {showUrlInput && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlValue}
            onChange={(e) => setUrlValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleUrlSubmit())}
            placeholder="https://example.com/photo.jpg"
            disabled={uploading}
            className="flex-1 text-sm border border-ink-200 rounded-lg px-3 py-1.5 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={handleUrlSubmit}
            disabled={uploading || !urlValue.trim()}
            className="text-xs font-medium bg-brand-600 text-white px-3 py-1.5 rounded-lg hover:bg-brand-700 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "जोड़ें"}
          </button>
        </div>
      )}
      {error && <p className="text-xs text-brand-600">{error}</p>}
    </div>
  );
}
