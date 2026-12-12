"use client";
import { useState, useTransition } from "react";
import { Mail } from "lucide-react";
import { subscribeToNewsletter } from "@/lib/actions/newsletter";

export function NewsletterCta() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await subscribeToNewsletter(email);
      setStatus(res.ok ? "ok" : "error");
      if (res.ok) setEmail("");
    });
  }

  return (
    <section className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 text-white p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex items-center gap-4">
        <div className="shrink-0 w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
          <Mail className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-display font-bold text-xl">रोज़ाना न्यूज़लेटर पाएं</h3>
          <p className="text-brand-100 text-sm mt-1">सबसे महत्वपूर्ण खबरें सीधे अपने इनबॉक्स में।</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="flex w-full md:w-auto gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="आपका ईमेल पता"
          className="flex-1 md:w-64 px-4 py-2.5 rounded-full text-ink-900 focus:outline-none focus:ring-2 focus:ring-white"
        />
        <button
          disabled={isPending}
          className="px-5 py-2.5 bg-ink-900 hover:bg-ink-800 rounded-full font-semibold whitespace-nowrap disabled:opacity-60"
        >
          {isPending ? "..." : "सब्सक्राइब करें"}
        </button>
      </form>
      {status === "ok" && <p className="text-xs text-green-200 mt-1">सब्सक्रिप्शन सफल रहा!</p>}
      {status === "error" && <p className="text-xs text-red-200 mt-1">कुछ गलत हुआ, पुनः प्रयास करें।</p>}
    </section>
  );
}
