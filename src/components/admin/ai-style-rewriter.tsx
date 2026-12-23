"use client";
import { useState } from "react";
import { Sparkles, Loader2, Check, X } from "lucide-react";
import type { RewriteStyle } from "@/app/api/admin/ai/rewrite/route";

const STYLES: { key: RewriteStyle; label: string }[] = [
  { key: "formal", label: "Formal" },
  { key: "conversational", label: "Conversational" },
  { key: "concise", label: "Concise" },
  { key: "simple_english", label: "Simple English" },
];

/**
 * A small "rewrite this field in another style" control, meant to sit next
 * to a title/excerpt input or the content editor. Always visible so editors
 * know the capability exists; when ANTHROPIC_API_KEY isn't configured on the
 * server it shows the same "contact developer" state used for the other
 * server-credential-gated integrations, rather than a button that silently
 * fails on click.
 */
export function AiStyleRewriter({
  value,
  onApply,
  isHtml = false,
  aiConfigured,
  label,
}: {
  value: string;
  onApply: (newValue: string) => void;
  isHtml?: boolean;
  aiConfigured: boolean;
  label?: string;
}) {
  const [pendingStyle, setPendingStyle] = useState<RewriteStyle | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runStyle(style: RewriteStyle) {
    setError(null);
    setPreview(null);
    if (!value.trim()) {
      setError("Write some text first.");
      return;
    }
    setPendingStyle(style);
    try {
      const res = await fetch("/api/admin/ai/rewrite", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: value, style, isHtml }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      setPreview(data.text as string);
    } catch {
      setError("Couldn't connect to the AI service.");
    } finally {
      setPendingStyle(null);
    }
  }

  if (!aiConfigured) {
    return (
      <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        <Sparkles className="w-3.5 h-3.5 shrink-0" />
        <span>AI style assistant{label ? ` (${label})` : ""} isn&apos;t set up — contact the developer.</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs text-ink-400 flex items-center gap-1 mr-1">
          <Sparkles className="w-3.5 h-3.5" /> Rewrite as:
        </span>
        {STYLES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => runStyle(s.key)}
            disabled={pendingStyle !== null}
            className="px-2.5 py-1 rounded-full text-xs font-medium border border-ink-200 hover:border-brand-400 hover:bg-brand-50 text-ink-700 disabled:opacity-50 flex items-center gap-1"
          >
            {pendingStyle === s.key && <Loader2 className="w-3 h-3 animate-spin" />}
            {s.label}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {preview !== null && (
        <div className="border border-brand-200 bg-brand-50/50 rounded-lg p-3 space-y-2">
          <div className="text-xs font-semibold text-ink-500">Preview</div>
          {isHtml ? (
            <div
              className="text-sm text-ink-800 max-h-48 overflow-y-auto bg-white rounded-md p-2 border border-ink-100"
              dangerouslySetInnerHTML={{ __html: preview }}
            />
          ) : (
            <p className="text-sm text-ink-800 max-h-48 overflow-y-auto bg-white rounded-md p-2 border border-ink-100 whitespace-pre-wrap">
              {preview}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                onApply(preview);
                setPreview(null);
              }}
              className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" /> Use this
            </button>
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="px-3 py-1.5 rounded-lg border border-ink-200 text-ink-600 text-xs font-semibold flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
