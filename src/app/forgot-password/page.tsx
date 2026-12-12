"use client";
import { useState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/public/auth-shell";
import { requestPasswordReset } from "@/lib/auth/actions";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);
    setMessage(res.ok ? res.message ?? "" : res.error);
  }

  return (
    <AuthShell title="पासवर्ड भूल गए?" subtitle="अपना पंजीकृत ईमेल दर्ज करें">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="आपका ईमेल पता"
          className="w-full px-4 py-2.5 rounded-lg border border-ink-200 dark:border-ink-700 dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        {message && <p className="text-sm text-ink-600 dark:text-ink-300">{message}</p>}
        <button
          disabled={loading}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg disabled:opacity-60"
        >
          {loading ? "भेजा जा रहा है..." : "रीसेट लिंक भेजें"}
        </button>
      </form>
      <p className="text-center text-sm text-ink-500 mt-6">
        <Link href="/login" className="text-brand-600 font-medium hover:underline">लॉगिन पर वापस जाएं</Link>
      </p>
    </AuthShell>
  );
}
