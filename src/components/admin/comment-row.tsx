"use client";
import { useState, useTransition } from "react";
import { moderateComment } from "@/lib/actions/moderation";
import { Check, X, Flag } from "lucide-react";

type Comment = {
  id: number;
  content: string;
  status: string;
  createdAt: Date | null;
  userName: string;
  articleTitle: string;
};

export function CommentModerationRow({ comment }: { comment: Comment }) {
  const [status, setStatus] = useState(comment.status);
  const [, startTransition] = useTransition();

  function act(next: "approved" | "spam" | "rejected") {
    setStatus(next);
    startTransition(() => { void moderateComment(comment.id, next); });
  }

  return (
    <div className="p-4 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-ink-800">{comment.content}</p>
        <p className="text-xs text-ink-400 mt-1">
          <span className="font-medium">{comment.userName}</span> on <span className="italic">{comment.articleTitle}</span>
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-ink-100 text-ink-600 capitalize">{status}</span>
        <button onClick={() => act("approved")} className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600"><Check className="w-4 h-4" /></button>
        <button onClick={() => act("rejected")} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"><X className="w-4 h-4" /></button>
        <button onClick={() => act("spam")} className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-600"><Flag className="w-4 h-4" /></button>
      </div>
    </div>
  );
}
