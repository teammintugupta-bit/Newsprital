"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, ImageIcon } from "lucide-react";

type MediaItem = { id: number; url: string; fileName: string; width: number | null; height: number | null; type: string };

export function MediaLibrary({ initial }: { initial: MediaItem[] }) {
  const [items, setItems] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch("/api/admin/media/upload", { method: "POST", body: fd });
        if (res.ok) {
          const data = await res.json();
          setItems((prev) => [{ id: data.id, url: data.url, fileName: file.name, width: data.width, height: data.height, type: "image" }, ...prev]);
        }
      } catch {
        // ignore individual failures, continue with remaining files
      }
    }
    setUploading(false);
  }

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="bg-white rounded-xl border-2 border-dashed border-ink-200 p-10 text-center"
      >
        <Upload className="w-8 h-8 mx-auto text-ink-300 mb-3" />
        <p className="text-sm text-ink-500 mb-3">Drag & drop images here, or click to browse</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Select Files"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {items.map((m) => (
          <div key={m.id} className="relative aspect-square rounded-lg overflow-hidden border border-ink-100 bg-ink-50">
            {m.type === "image" ? (
              <Image src={m.url} alt={m.fileName} fill className="object-cover" unoptimized />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-ink-300">
                <ImageIcon className="w-8 h-8" />
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && <p className="text-ink-400 text-sm col-span-full">No media uploaded yet.</p>}
      </div>
    </div>
  );
}
