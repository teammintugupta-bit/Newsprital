import { db } from "@/lib/db";
import { comments, users, articles } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { CommentModerationRow } from "@/components/admin/comment-row";

export const metadata = { title: "Comments" };

export default async function AdminCommentsPage() {
  const rows = await db
    .select({
      id: comments.id,
      content: comments.content,
      status: comments.status,
      createdAt: comments.createdAt,
      userName: users.name,
      articleTitle: articles.title,
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .innerJoin(articles, eq(comments.articleId, articles.id))
    .orderBy(desc(comments.createdAt))
    .limit(100);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Comments</h1>
        <p className="text-sm text-ink-500">{rows.filter((r) => r.status === "pending").length} pending moderation</p>
      </div>
      <div className="bg-white rounded-xl border border-ink-100 divide-y divide-ink-50">
        {rows.map((r) => (
          <CommentModerationRow key={r.id} comment={r} />
        ))}
        {rows.length === 0 && <p className="text-ink-400 text-sm p-6">No comments yet.</p>}
      </div>
    </div>
  );
}
