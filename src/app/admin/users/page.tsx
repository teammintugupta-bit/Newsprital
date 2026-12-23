import { getAllUsersForAdmin, getAllRoles } from "@/lib/data/admin";
import { UserTable } from "@/components/admin/user-table";
import { ConsolidateAdminCard } from "@/components/admin/consolidate-admin-card";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

export const metadata = { title: "Users & Roles" };

export default async function AdminUsersPage() {
  const [users, roles, session] = await Promise.all([getAllUsersForAdmin(), getAllRoles(), auth()]);
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Users & Roles</h1>
        <p className="text-sm text-ink-500">{users.length} registered users</p>
      </div>
      {role === "super-administrator" && <ConsolidateAdminCard />}
      <UserTable initial={users} roles={roles} />
    </div>
  );
}
