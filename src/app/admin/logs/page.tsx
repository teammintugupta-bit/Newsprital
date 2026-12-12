import { db } from "@/lib/db";
import { activityLogs, users } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

export const metadata = { title: "Activity Logs" };

export default async function AdminLogsPage() {
  const logs = await db
    .select({
      id: activityLogs.id,
      action: activityLogs.action,
      description: activityLogs.description,
      createdAt: activityLogs.createdAt,
      userName: users.name,
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.userId, users.id))
    .orderBy(desc(activityLogs.createdAt))
    .limit(200);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Activity Logs</h1>
        <p className="text-sm text-ink-500">Audit trail of admin and editorial actions</p>
      </div>
      <div className="bg-white rounded-xl border border-ink-100 divide-y divide-ink-50">
        {logs.map((l) => (
          <div key={l.id} className="px-4 py-3 flex items-center justify-between text-sm">
            <div>
              <span className="font-medium text-ink-800">{l.userName ?? "System"}</span>{" "}
              <span className="text-ink-500">{l.description ?? l.action}</span>
            </div>
            <span className="text-xs text-ink-400">
              {l.createdAt ? new Date(l.createdAt).toLocaleString("en-IN") : "—"}
            </span>
          </div>
        ))}
        {logs.length === 0 && <p className="text-ink-400 text-sm p-6">No activity recorded yet.</p>}
      </div>
    </div>
  );
}
