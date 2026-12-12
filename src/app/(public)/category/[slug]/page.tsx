import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getArticlesByCategorySlug } from "@/lib/data/articles";
import { ArticleCard } from "@/components/public/article-card";
import { decodeSlug } from "@/lib/utils/slug";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };
const PER_PAGE = 12;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (!cat) return {};
  return { title: cat.nameHi, description: cat.description ?? undefined };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const { page } = await searchParams;
  const pageNum = Math.max(1, Number(page ?? 1));

  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (!cat) notFound();

  const articlesList = await getArticlesByCategorySlug(slug, PER_PAGE, (pageNum - 1) * PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <span className="w-2 h-10 rounded-full" style={{ backgroundColor: cat.color ?? "#B91C1C" }} />
        <div>
          <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white">{cat.nameHi}</h1>
          {cat.description && <p className="text-ink-500 text-sm mt-1">{cat.description}</p>}
        </div>
      </div>

      {articlesList.length === 0 ? (
        <p className="text-ink-400 py-20 text-center">इस श्रेणी में अभी कोई लेख उपलब्ध नहीं है।</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articlesList.map((a) => (
            <ArticleCard key={a.slug} article={a} size="lg" />
          ))}
        </div>
      )}

      <div className="flex justify-center gap-3 mt-10">
        {pageNum > 1 && (
          <a href={`?page=${pageNum - 1}`} className="px-4 py-2 rounded-full border border-ink-200 dark:border-ink-700 text-sm font-medium hover:bg-ink-50 dark:hover:bg-ink-800">
            पिछला
          </a>
        )}
        {articlesList.length === PER_PAGE && (
          <a href={`?page=${pageNum + 1}`} className="px-4 py-2 rounded-full border border-ink-200 dark:border-ink-700 text-sm font-medium hover:bg-ink-50 dark:hover:bg-ink-800">
            अगला
          </a>
        )}
      </div>
    </div>
  );
}
