"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { AuthShell } from "@/components/public/auth-shell";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("ईमेल या पासवर्ड गलत है");
      return;
    }
    router.push(params.get("callbackUrl") ?? "/");
    router.refresh();
  }

  return (
    <AuthShell title="लॉगिन करें" subtitle="अपने खाते में प्रवेश करें">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-300">ईमेल</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mt-1 px-4 py-2.5 rounded-lg border border-ink-200 dark:border-ink-700 dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-ink-700 dark:text-ink-300">पासवर्ड</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mt-1 px-4 py-2.5 rounded-lg border border-ink-200 dark:border-ink-700 dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        {error && <p className="text-sm text-brand-600">{error}</p>}
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-brand-600 hover:underline">पासवर्ड भूल गए?</Link>
        </div>
        <button
          disabled={loading}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
        >
          {loading ? "लॉगिन हो रहा है..." : "लॉगिन करें"}
        </button>
      </form>
      <p className="text-center text-sm text-ink-500 mt-6">
        खाता नहीं है?{" "}
        <Link href="/register" className="text-brand-600 font-medium hover:underline">पंजीकरण करें</Link>
      </p>
      <div className="mt-6 pt-6 border-t border-ink-100 dark:border-ink-800 text-xs text-ink-400">
        डेमो लॉगिन: <code>admin@hindinews.test</code> / <code>Password@123</code>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
