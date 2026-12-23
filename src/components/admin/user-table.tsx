"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, X, KeyRound, Check } from "lucide-react";
import { changeUserRole, toggleUserActive, adminCreateUser, adminResetUserPassword } from "@/lib/actions/users";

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
  const router = useRouter();

  // router.refresh() (called after adding a user below) re-runs the server
  // component and gives this client component a fresh `initial` prop, but a
  // plain useState(initial) only reads that prop once on mount — so without
  // this, a newly created user wouldn't show up until a full page reload.
  // Adjusting state during render (rather than in an effect) is React's
  // recommended way to pick up a changed prop like this.
  const [prevInitial, setPrevInitial] = useState(initial);
  if (initial !== prevInitial) {
    setPrevInitial(initial);
    setItems(initial);
  }

  // Roles are ordered by level ascending, so roles[0] is "Guest" — not a
  // sensible default for a brand-new account. Default to the plain "user"
  // role instead (falling back to whatever sorts first if it's missing).
  const defaultRoleId = roles.find((r) => r.slug === "user")?.id ?? roles[0]?.id ?? 0;

  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", roleId: defaultRoleId });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Per-row "reset password" — a direct admin-side fallback since the
  // "Forgot password?" email flow on /login depends on SMTP being
  // configured, which isn't guaranteed.
  const [resetRowId, setResetRowId] = useState<number | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetSaving, setResetSaving] = useState(false);
  const [resetDoneId, setResetDoneId] = useState<number | null>(null);

  async function handleResetPassword(userId: number) {
    setResetError("");
    if (resetPassword.length < 8) {
      setResetError("At least 8 characters");
      return;
    }
    setResetSaving(true);
    const res = await adminResetUserPassword(userId, resetPassword);
    setResetSaving(false);
    if (!res.ok) {
      setResetError(res.error);
      return;
    }
    setResetRowId(null);
    setResetPassword("");
    setResetDoneId(userId);
    setTimeout(() => setResetDoneId((id) => (id === userId ? null : id)), 4000);
  }

  function handleRoleChange(userId: number, roleId: number) {
    setItems((prev) => prev.map((u) => (u.id === userId ? { ...u, roleId } : u)));
    startTransition(() => { void changeUserRole(userId, roleId); });
  }

  function handleToggle(userId: number, isActive: boolean) {
    setItems((prev) => prev.map((u) => (u.id === userId ? { ...u, isActive } : u)));
    startTransition(() => { void toggleUserActive(userId, isActive); });
  }

  async function handleAddUser(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await adminCreateUser(form);
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setForm({ name: "", email: "", password: "", roleId: defaultRoleId });
    setShowAddForm(false);
    router.refresh();
  }

  return (
    <div className="bg-white rounded-xl border border-ink-100 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-ink-100">
        <p className="text-xs text-ink-500">
          Only you (the admin) can create new users — public registration is disabled.
        </p>
        <button
          onClick={() => setShowAddForm((v) => !v)}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white transition-colors"
        >
          {showAddForm ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
          Add New User
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddUser} className="px-4 py-4 border-b border-ink-100 bg-ink-50 grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-start">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-ink-200 text-sm sm:col-span-1"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-ink-200 text-sm sm:col-span-1"
          />
          <input
            required
            type="text"
            minLength={8}
            placeholder="Password (at least 8 characters)"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-ink-200 text-sm sm:col-span-1 font-mono"
          />
          <select
            value={form.roleId}
            onChange={(e) => setForm((f) => ({ ...f, roleId: Number(e.target.value) }))}
            className="px-3 py-2 rounded-lg border border-ink-200 text-sm sm:col-span-1"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
          <button
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-ink-900 hover:bg-ink-800 text-white text-sm font-semibold transition-colors disabled:opacity-60 sm:col-span-1"
          >
            {saving ? "Creating..." : "Create Account"}
          </button>
          {error && <p className="sm:col-span-5 text-xs text-brand-600">{error}</p>}
        </form>
      )}

      <table className="w-full text-sm">
        <thead className="bg-ink-50">
          <tr className="text-left text-ink-500">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Joined</th>
            <th className="px-4 py-3 font-medium">Password</th>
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
              <td className="px-4 py-3">
                {resetRowId === u.id ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      autoFocus
                      type="text"
                      placeholder="New password"
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleResetPassword(u.id)}
                      className="px-2 py-1 rounded-lg border border-ink-200 text-xs font-mono w-32"
                    />
                    <button
                      disabled={resetSaving}
                      onClick={() => handleResetPassword(u.id)}
                      className="px-2 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold disabled:opacity-50"
                    >
                      {resetSaving ? "..." : "Set"}
                    </button>
                    <button
                      onClick={() => {
                        setResetRowId(null);
                        setResetPassword("");
                        setResetError("");
                      }}
                      className="text-ink-400 hover:text-ink-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    {resetError && <span className="text-xs text-red-600">{resetError}</span>}
                  </div>
                ) : resetDoneId === u.id ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-700 font-medium">
                    <Check className="w-3.5 h-3.5" /> Updated
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      setResetRowId(u.id);
                      setResetPassword("");
                      setResetError("");
                    }}
                    title="Reset password"
                    className="flex items-center gap-1 text-xs text-ink-500 hover:text-brand-600"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> Reset
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
