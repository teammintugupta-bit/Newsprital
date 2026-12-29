import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTagBySlug, getArticlesByTagSlug } from "@/lib/data/articles";
import { ArticleCard } from "@/components/public/article-card";
import { decodeSlug } from "@/lib/utils/slug";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const tag = await getTagBySlug(decodeSlug(rawSlug));
  if (!tag) return {};
  const found = await getArticlesByTagSlug(tag.slug, 24);
  return {
    title: `#${tag.name}`,
    alternates: { canonical: `/tag/${tag.slug}` },
    robots: found.length === 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function TagPage({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const tag = await getTagBySlug(slug);
  if (!tag) notFound();

  const articlesList = await getArticlesByTagSlug(slug, 24);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white mb-8">#{tag.name}</h1>
      {articlesList.length === 0 ? (
        <p className="text-ink-400 py-20 text-center">No articles are available for this tag right now.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articlesList.map((a) => (
            <ArticleCard key={a.slug} article={a} size="lg" />
          ))}
        </div>
      )}
    </div>
  );
}
