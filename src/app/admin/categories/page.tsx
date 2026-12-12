import { getAllCategoriesForAdmin } from "@/lib/data/admin";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const categories = await getAllCategoriesForAdmin();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Categories</h1>
        <p className="text-sm text-ink-500">Manage news categories and state-wise sections</p>
      </div>
      <CategoryManager initial={categories} />
    </div>
  );
}
