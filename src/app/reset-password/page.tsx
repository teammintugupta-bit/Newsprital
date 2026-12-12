"use client";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AuthShell } from "@/components/public/auth-shell";
import { resetPassword } from "@/lib/auth/actions";

function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const email = params.get("email") ?? "";
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await resetPassword(email, token, password);
    setLoading(false);
    setMessage(res.ok ? { ok: true, text: res.message ?? "" } : { ok: false, text: res.error });
    if (res.ok) setTimeout(() => router.push("/login"), 1500);
  }

  return (
    <AuthShell title="नया पासवर्ड सेट करें">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="नया पासवर्ड"
          className="w-full px-4 py-2.5 rounded-lg border border-ink-200 dark:border-ink-700 dark:bg-ink-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        {message && (
          <p className={`text-sm ${message.ok ? "text-green-600" : "text-brand-600"}`}>{message.text}</p>
        )}
        <button
          disabled={loading}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg disabled:opacity-60"
        >
          {loading ? "सहेजा जा रहा है..." : "पासवर्ड बदलें"}
        </button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
