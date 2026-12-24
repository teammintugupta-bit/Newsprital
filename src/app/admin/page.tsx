import { db } from "@/lib/db";
import { articles, users, comments, newsletterSubscribers } from "@/lib/db/schema";
import { sql, desc, eq } from "drizzle-orm";
import { StatCard } from "@/components/admin/stat-card";
import { Newspaper, Users, MessageSquare, Mail, Eye } from "lucide-react";
import Link from "next/link";
import { countArticlesByStatus } from "@/lib/data/articles";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboard() {
  const [[articleCount], [userCount], [commentCount], [subscriberCount], [viewsSum]] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(articles),
    db.select({ count: sql<number>`count(*)` }).from(users),
    db.select({ count: sql<number>`count(*)` }).from(comments).where(eq(comments.status, "pending")),
    db.select({ count: sql<number>`count(*)` }).from(newsletterSubscribers),
    db.select({ sum: sql<number>`coalesce(sum(${articles.viewsCount}),0)` }).from(articles),
  ]);

  const statusCounts = await countArticlesByStatus();
  const recentArticles = await db
    .select({ id: articles.id, title: articles.title, status: articles.status, updatedAt: articles.updatedAt })
    .from(articles)
    .orderBy(desc(articles.updatedAt))
    .limit(8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Dashboard</h1>
        <p className="text-sm text-ink-500">Real-time overview of Ingloble News operations</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Articles" value={articleCount.count} icon={Newspaper} accent="brand" href="/admin/articles" />
        <StatCard label="Total Users" value={userCount.count} icon={Users} accent="blue" href="/admin/users" />
        <StatCard label="Pending Comments" value={commentCount.count} icon={MessageSquare} accent="gold" href="/admin/comments" />
        <StatCard label="Newsletter Subscribers" value={subscriberCount.count} icon={Mail} accent="green" href="/admin/newsletter" />
        <StatCard label="Total Views" value={Number(viewsSum.sum).toLocaleString("en-IN")} icon={Eye} accent="brand" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-ink-100 p-5">
          <h2 className="font-semibold text-ink-900 mb-4">Recently Updated Articles</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-400 border-b border-ink-100">
                <th className="pb-2 font-medium">Title</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {recentArticles.map((a) => (
                <tr key={a.id} className="border-b border-ink-50 last:border-0">
                  <td className="py-2.5 pr-4">
                    <Link href={`/admin/articles/${a.id}`} className="font-medium text-ink-800 hover:text-brand-600 line-clamp-1">
                      {a.title}
                    </Link>
                  </td>
                  <td className="py-2.5">
                    <StatusPill status={a.status} />
                  </td>
                  <td className="py-2.5 text-ink-400 text-xs">
                    {a.updatedAt ? new Date(a.updatedAt).toLocaleString("en-IN") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border border-ink-100 p-5">
          <h2 className="font-semibold text-ink-900 mb-4">Articles by Status</h2>
          <div className="space-y-3">
            {statusCounts.map((s) => (
              <div key={s.status} className="flex items-center justify-between text-sm">
                <StatusPill status={s.status} />
                <span className="font-semibold text-ink-700">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    draft: "bg-ink-100 text-ink-600",
    pending_review: "bg-amber-100 text-amber-700",
    approved: "bg-blue-100 text-blue-700",
    scheduled: "bg-purple-100 text-purple-700",
    published: "bg-emerald-100 text-emerald-700",
    archived: "bg-ink-200 text-ink-500",
    rejected: "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${map[status] ?? "bg-ink-100"}`}>
      {status.replace("_", " ")}
    </span>
  );
}
