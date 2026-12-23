"use client";
import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2, Sparkles } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };

type DraftContext = {
  title?: string;
  excerpt?: string;
  contentText?: string;
  categoryName?: string | null;
  tagNames?: string[];
  status?: string;
  hasFeaturedImage?: boolean;
};

/**
 * A floating "writing assistant" chat, scoped to the article editor. It's
 * handed a live snapshot of the draft on every message, so its advice is
 * grounded in what's actually on the page right now (title, excerpt,
 * category, whether there's a featured image, etc.) rather than generic
 * tips disconnected from the real draft.
 */
export function AiWritingAssistant({ getContext, aiConfigured }: { getContext: () => DraftContext; aiConfigured: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    setError(null);
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/admin/ai/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next, context: getContext() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply as string }]);
    } catch {
      setError("Couldn't connect to the AI service.");
    } finally {
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 z-40 w-12 h-12 rounded-full bg-ink-900 hover:bg-ink-800 text-white shadow-lg flex items-center justify-center"
        title="Writing assistant"
      >
        <MessageCircle className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 left-6 z-40 w-[22rem] max-h-[32rem] bg-white rounded-xl border border-ink-200 shadow-2xl flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-ink-900 text-white shrink-0">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="w-4 h-4" /> Writing Assistant
        </div>
        <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {!aiConfigured ? (
        <div className="p-4 text-xs text-amber-800 bg-amber-50 flex items-start gap-2">
          <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>The writing assistant isn&apos;t set up yet &mdash; contact the developer.</span>
        </div>
      ) : (
        <>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-ink-50/50">
            {messages.length === 0 && (
              <p className="text-xs text-ink-400 px-1">
                Ask for help with your headline, structure, SEO, or what&apos;s still missing from this draft.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-6 bg-brand-600 text-white text-sm rounded-lg rounded-br-sm px-3 py-2 whitespace-pre-wrap"
                    : "mr-6 bg-white border border-ink-100 text-ink-800 text-sm rounded-lg rounded-bl-sm px-3 py-2 whitespace-pre-wrap"
                }
              >
                {m.content}
              </div>
            ))}
            {sending && (
              <div className="mr-6 bg-white border border-ink-100 text-ink-400 text-sm rounded-lg rounded-bl-sm px-3 py-2 flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...
              </div>
            )}
            {error && <p className="text-xs text-red-600 px-1">{error}</p>}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 p-2.5 border-t border-ink-100 shrink-0"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about this draft..."
              className="flex-1 px-3 py-2 rounded-lg border border-ink-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="w-9 h-9 shrink-0 rounded-lg bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
