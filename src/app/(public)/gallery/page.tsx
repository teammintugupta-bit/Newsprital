import type { Metadata } from "next";
import { getGalleryArticles } from "@/lib/data/articles";
import { ArticleCard } from "@/components/public/article-card";
import { AuthorPhotoGallery } from "@/components/public/author-photo-gallery";

export const metadata: Metadata = { title: "फोटो गैलरी" };
export const revalidate = 60;

export default async function GalleryPage() {
  const items = await getGalleryArticles(24);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white mb-8">फोटो गैलरी</h1>

      <div className="mb-14">
        <AuthorPhotoGallery />
      </div>

      <h2 className="font-display font-bold text-xl text-ink-900 dark:text-white mb-5">समाचार फोटो गैलरी</h2>
      {items.length === 0 ? (
        <p className="text-ink-400 py-20 text-center">अभी कोई समाचार फोटो गैलरी प्रकाशित नहीं हुई है। जल्द ही यहाँ नई सामग्री जोड़ी जाएगी।</p>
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
