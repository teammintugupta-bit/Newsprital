import { ArticleForm } from "@/components/admin/article-form";
import { getAllCategoriesForAdmin, getAllTagsForAdmin } from "@/lib/data/admin";
import { getIntegrationStatuses } from "@/lib/integrations-status";

export const metadata = { title: "New Article" };

export default async function NewArticlePage() {
  const [categories, tags] = await Promise.all([getAllCategoriesForAdmin(), getAllTagsForAdmin()]);
  const aiConfigured = Boolean(getIntegrationStatuses().find((s) => s.key === "ai")?.configured);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">New Article</h1>
        <p className="text-sm text-ink-500">Write and publish a new Hindi news article</p>
      </div>
      <ArticleForm mode="create" categories={categories} tags={tags} aiConfigured={aiConfigured} />
    </div>
  );
}
