import { getAllTagsForAdmin } from "@/lib/data/admin";
import { TagManager } from "@/components/admin/tag-manager";

export const metadata = { title: "Tags" };

export default async function AdminTagsPage() {
  const tags = await getAllTagsForAdmin();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Tags</h1>
        <p className="text-sm text-ink-500">Manage article tags</p>
      </div>
      <TagManager initial={tags} />
    </div>
  );
}
