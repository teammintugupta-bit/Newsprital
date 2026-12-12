"use client";
import { useState, useTransition } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { toggleBookmark } from "@/lib/actions/bookmarks";

export function BookmarkButton({
  articleId,
  articlePath,
  initialBookmarked,
}: {
  articleId: number;
  articlePath: string;
  initialBookmarked: boolean;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(articlePath)}`);
      return;
    }
    startTransition(async () => {
      const res = await toggleBookmark(articleId, articlePath);
      if (res.ok) setBookmarked(res.bookmarked);
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={pending}
      className="flex items-center gap-1 hover:underline disabled:opacity-60"
      aria-pressed={bookmarked}
    >
      <Bookmark className={`w-4 h-4 ${bookmarked ? "fill-brand-600 text-brand-600" : ""}`} />
      {bookmarked ? "सहेजा गया" : "सहेजें"}
    </button>
  );
}
