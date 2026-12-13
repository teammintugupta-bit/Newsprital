"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { deleteArticle } from "@/lib/actions/articles";

export function DeleteArticleButton({ id, title }: { id: number; title: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleDelete() {
    if (!window.confirm(`"${title}" को स्थायी रूप से हटाएं? यह वापस नहीं लिया जा सकता।`)) return;
    setError("");
    startTransition(async () => {
      const res = await deleteArticle(id);
      if (res.ok) {
        router.refresh();
      } else {
        setError(res.error ?? "Failed to delete");
      }
    });
  }

  return (
    <div className="inline-flex items-center gap-1">
      <button
        onClick={handleDelete}
        disabled={isPending}
        title="Delete article"
        className="text-ink-400 hover:text-brand-600 inline-flex disabled:opacity-50"
      >
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
      </button>
      {error && <span className="text-[10px] text-brand-600">{error}</span>}
    </div>
  );
}
