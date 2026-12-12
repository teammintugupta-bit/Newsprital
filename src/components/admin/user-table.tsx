"use client";
import { useState, useTransition } from "react";
import { changeUserRole, toggleUserActive } from "@/lib/actions/users";

type UserRow = {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  roleId: number;
  roleSlug: string;
  roleName: string;
  createdAt: Date | null;
};
type Role = { id: number; name: string; slug: string };

export function UserTable({ initial, roles }: { initial: UserRow[]; roles: Role[] }) {
  const [items, setItems] = useState(initial);
  const [, startTransition] = useTransition();

  function handleRoleChange(userId: number, roleId: number) {
    setItems((prev) => prev.map((u) => (u.id === userId ? { ...u, roleId } : u)));
    startTransition(() => { void changeUserRole(userId, roleId); });
  }

  function handleToggle(userId: number, isActive: boolean) {
    setItems((prev) => prev.map((u) => (u.id === userId ? { ...u, isActive } : u)));
    startTransition(() => { void toggleUserActive(userId, isActive); });
  }

  return (
    <div className="bg-white rounded-xl border border-ink-100 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-ink-50">
          <tr className="text-left text-ink-500">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Joined</th>
          </tr>
        </thead>
        <tbody>
          {items.map((u) => (
            <tr key={u.id} className="border-t border-ink-50">
              <td className="px-4 py-3 font-medium text-ink-800">{u.name}</td>
              <td className="px-4 py-3 text-ink-600">{u.email}</td>
              <td className="px-4 py-3">
                <select
                  value={u.roleId}
                  onChange={(e) => handleRoleChange(u.id, Number(e.target.value))}
                  className="px-2 py-1 rounded-lg border border-ink-200 text-xs"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3">
                <button
                  onClick={() => handleToggle(u.id, !u.isActive)}
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    u.isActive ? "bg-emerald-100 text-emerald-700" : "bg-ink-200 text-ink-500"
                  }`}
                >
                  {u.isActive ? "Active" : "Suspended"}
                </button>
              </td>
              <td className="px-4 py-3 text-ink-400 text-xs">
                {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
