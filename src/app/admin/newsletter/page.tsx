import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/db/schema";
import { desc, sql, eq } from "drizzle-orm";
import { StatCard } from "@/components/admin/stat-card";
import { Mail, UserCheck } from "lucide-react";
import { auth } from "@/lib/auth/config";
import { canSee, type RoleSlug } from "@/lib/auth/permissions";
import { redirect } from "next/navigation";

export const metadata = { title: "Newsletter" };

export default async function AdminNewsletterPage() {
  // This page lists real subscriber email addresses — previously it was
  // only hidden from lower-role users in the sidebar (canSee), not actually
  // blocked here, so the URL alone would show everyone's email to anyone
  // logged into admin. Enforce the same administrator-only rule server-side.
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!canSee("newsletter", role)) redirect("/admin");

  const [subscribers, [total], [active]] = await Promise.all([
    db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.subscribedAt)).limit(100),
    db.select({ count: sql<number>`count(*)` }).from(newsletterSubscribers),
    db.select({ count: sql<number>`count(*)` }).from(newsletterSubscribers).where(eq(newsletterSubscribers.isActive, true)),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Newsletter Subscribers</h1>
        <p className="text-sm text-ink-500">Manage your email subscriber list</p>
      </div>
      <div className="grid grid-cols-2 gap-4 max-w-md">
        <StatCard label="Total Subscribers" value={total.count} icon={Mail} accent="brand" />
        <StatCard label="Active" value={active.count} icon={UserCheck} accent="green" />
      </div>
      <div className="bg-white rounded-xl border border-ink-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-50"><tr className="text-left text-ink-500">
            <th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Subscribed On</th>
          </tr></thead>
          <tbody>
            {subscribers.map((s) => (
              <tr key={s.id} className="border-t border-ink-50">
                <td className="px-4 py-3 font-medium">{s.email}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.isActive ? "bg-emerald-100 text-emerald-700" : "bg-ink-200 text-ink-500"}`}>
                    {s.isActive ? "Active" : "Unsubscribed"}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-400 text-xs">
                  {s.subscribedAt ? new Date(s.subscribedAt).toLocaleDateString("en-IN") : "—"}
                </td>
              </tr>
            ))}
            {subscribers.length === 0 && <tr><td colSpan={3} className="text-center py-10 text-ink-400">No subscribers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
