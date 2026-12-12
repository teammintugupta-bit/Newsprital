import { getAllUsersForAdmin, getAllRoles } from "@/lib/data/admin";
import { UserTable } from "@/components/admin/user-table";

export const metadata = { title: "Users & Roles" };

export default async function AdminUsersPage() {
  const [users, roles] = await Promise.all([getAllUsersForAdmin(), getAllRoles()]);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Users & Roles</h1>
        <p className="text-sm text-ink-500">{users.length} registered users</p>
      </div>
      <UserTable initial={users} roles={roles} />
    </div>
  );
}
