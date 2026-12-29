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
          <h3 className="font-display font-bold text-xl">Get the Daily Newsletter</h3>
          <p className="text-brand-100 text-sm mt-1">The most important news, straight to your inbox.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="flex w-full md:w-auto gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email"
          className="flex-1 min-w-0 md:w-64 px-4 py-2.5 rounded-full bg-white text-ink-900 placeholder:text-ink-500 focus:outline-none focus:ring-2 focus:ring-white"
        />
        <button
          disabled={isPending}
          className="shrink-0 px-5 py-2.5 bg-ink-900 hover:bg-ink-800 rounded-full font-semibold whitespace-nowrap disabled:opacity-60"
        >
          {isPending ? "..." : "Subscribe"}
        </button>
      </form>
      {status === "ok" && <p className="text-xs text-green-200 mt-1">Subscribed successfully!</p>}
      {status === "error" && <p className="text-xs text-red-200 mt-1">Something went wrong, please try again.</p>}
    </section>
  );
}
