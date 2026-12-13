import { notFound } from "next/navigation";
import { ArticleForm } from "@/components/admin/article-form";
import { getAllCategoriesForAdmin, getAllTagsForAdmin, getArticleForEdit } from "@/lib/data/admin";
import { getIntegrationStatuses } from "@/lib/integrations-status";

export const metadata = { title: "Edit Article" };

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const articleId = Number(id);
  if (Number.isNaN(articleId)) notFound();

  const [categories, tags, data] = await Promise.all([
    getAllCategoriesForAdmin(),
    getAllTagsForAdmin(),
    getArticleForEdit(articleId),
  ]);

  if (!data) notFound();
  const { article, tagIds, featuredImageUrl } = data;
  const aiConfigured = Boolean(getIntegrationStatuses().find((s) => s.key === "ai")?.configured);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Edit Article</h1>
        <p className="text-sm text-ink-500 line-clamp-1">{article.title}</p>
      </div>
      <ArticleForm
        mode="edit"
        articleId={articleId}
        categories={categories}
        tags={tags}
        aiConfigured={aiConfigured}
        initialFeaturedImageUrl={featuredImageUrl}
        initial={{
          title: article.title,
          excerpt: article.excerpt ?? "",
          contentHtml: article.contentHtml ?? "",
          featuredImageId: article.featuredImageId ?? undefined,
          categoryId: article.categoryId,
          stateCategoryId: article.stateCategoryId ?? undefined,
          tagIds,
          status: article.status,
          isFeatured: article.isFeatured,
          isBreaking: article.isBreaking,
          isTrending: article.isTrending,
          isPremium: article.isPremium,
          isEditorial: article.isEditorial,
          articleType: article.articleType,
          scheduledAt: article.scheduledAt ? article.scheduledAt.toISOString().slice(0, 16) : "",
          seoTitle: article.seoTitle ?? "",
          seoDescription: article.seoDescription ?? "",
        }}
      />
    </div>
  );
}
