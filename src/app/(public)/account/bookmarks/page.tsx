import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/lib/auth/config";
import { getBookmarkedArticles } from "@/lib/data/articles";
import { ArticleCard } from "@/components/public/article-card";

export const metadata: Metadata = { title: "सहेजे गए लेख" };

export default async function BookmarksPage() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect("/login?callbackUrl=/account/bookmarks");

  const items = await getBookmarkedArticles(Number(userId), 48);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white mb-8">सहेजे गए लेख</h1>
      {items.length === 0 ? (
        <p className="text-ink-400 py-20 text-center">
          आपने अभी तक कोई लेख नहीं सहेजा है। किसी भी लेख पर &quot;सहेजें&quot; बटन दबाकर उसे यहाँ जोड़ें।
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((a) => (
            <ArticleCard key={a.slug} article={a} size="lg" />
          ))}
        </div>
      )}
    </div>
  );
}
