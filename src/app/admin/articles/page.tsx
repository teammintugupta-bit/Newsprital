import Link from "next/link";
import { getArticlesForAdmin } from "@/lib/data/articles";
import { Plus, Eye } from "lucide-react";
import { DeleteArticleButton } from "@/components/admin/delete-article-button";

export const metadata = { title: "Articles" };

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string }>;
}) {
  const { status, search } = await searchParams;
  const list = await getArticlesForAdmin({ status, search, limit: 100 });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Articles</h1>
          <p className="text-sm text-ink-500">{list.length} articles</p>
        </div>
        <Link
          href="/admin/articles/new"
          className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> New Article
        </Link>
      </div>

      <form className="flex flex-wrap gap-3">
        <input
          name="search"
          defaultValue={search}
          placeholder="Search by title..."
          className="px-3 py-2 rounded-lg border border-ink-200 text-sm flex-1 min-w-[160px]"
        />
        <select name="status" defaultValue={status ?? ""} className="px-3 py-2 rounded-lg border border-ink-200 text-sm">
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="pending_review">Pending Review</option>
          <option value="published">Published</option>
          <option value="scheduled">Scheduled</option>
          <option value="archived">Archived</option>
        </select>
        <button className="px-4 py-2 rounded-lg border border-ink-200 text-sm font-medium hover:bg-ink-50">Filter</button>
      </form>

      <div className="bg-white rounded-xl border border-ink-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead className="bg-ink-50">
              <tr className="text-left text-ink-500">
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Author</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Views</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className="border-t border-ink-50 hover:bg-ink-50/50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/articles/${a.id}`} className="font-medium text-ink-800 hover:text-brand-600 line-clamp-1 max-w-sm block">
                      {a.title}
                    </Link>
                    <div className="flex gap-1 mt-1">
                      {a.isFeatured && <Badge>Featured</Badge>}
                      {a.isBreaking && <Badge color="red">Breaking</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-600">{a.categoryNameHi}</td>
                  <td className="px-4 py-3 text-ink-600">{a.authorName}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-ink-100 text-ink-600 capitalize">
                      {a.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-500">{a.viewsCount.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {a.status === "published" && (
                        <Link href={`/article/${a.slug}`} target="_blank" className="text-ink-400 hover:text-brand-600 inline-flex">
                          <Eye className="w-4 h-4" />
                        </Link>
                      )}
                      <DeleteArticleButton id={a.id} title={a.title} />
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-ink-400">No articles found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Badge({ children, color = "ink" }: { children: React.ReactNode; color?: "ink" | "red" }) {
  return (
    <span
      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
        color === "red" ? "bg-red-100 text-red-700" : "bg-ink-100 text-ink-600"
      }`}
    >
      {children}
    </span>
  );
}
