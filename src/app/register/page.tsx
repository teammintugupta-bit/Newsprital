"use client";
import { useState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/public/auth-shell";
import { registerUser } from "@/lib/auth/actions";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await registerUser(form);
    setLoading(false);
    setMessage(res.ok ? { ok: true, text: res.message ?? "" } : { ok: false, text: res.error });
  }

  return (
    <AuthShell title="नया खाता बनाएं" subtitle="मुफ़्त में पंजीकरण करें">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-300">पूरा नाम</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full mt-1 px-4 py-2.5 rounded-lg border border-ink-200 dark:border-ink-700 dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-300">ईमेल</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full mt-1 px-4 py-2.5 rounded-lg border border-ink-200 dark:border-ink-700 dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-300">पासवर्ड</label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="w-full mt-1 px-4 py-2.5 rounded-lg border border-ink-200 dark:border-ink-700 dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        {message && (
          <p className={`text-sm ${message.ok ? "text-green-600" : "text-brand-600"}`}>{message.text}</p>
        )}
        <button
          disabled={loading}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
        >
          {loading ? "पंजीकरण हो रहा है..." : "पंजीकरण करें"}
        </button>
      </form>
      <p className="text-center text-sm text-ink-500 mt-6">
        पहले से खाता है?{" "}
        <Link href="/login" className="text-brand-600 font-medium hover:underline">लॉगिन करें</Link>
      </p>
    </AuthShell>
  );
}
