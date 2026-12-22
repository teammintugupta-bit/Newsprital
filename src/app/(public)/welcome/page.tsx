import type { Metadata } from "next";
import Link from "next/link";
import {
  Zap,
  LayoutGrid,
  ShieldCheck,
  Smartphone,
  Globe2,
  Newspaper,
  ArrowRight,
  Megaphone,
} from "lucide-react";
import { getNavCategories, getSiteSettings, getSiteStats } from "@/lib/data/site";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import { StatCounter } from "@/components/public/stat-counter";

export const metadata: Metadata = {
  title: "Inglobe News — A Trustworthy News Platform",
  description:
    "Politics, business, sports, entertainment, technology and lifestyle — the freshest, most trustworthy news, all in one place.",
};

// A standalone promotional/pitch page for the brand itself — distinct from
// the live news homepage (which is article-listing-first). This is meant
// to be shared on its own (social bios, partner outreach, etc.) to
// introduce Inglobe News as a platform, with real, live counts rather than
// invented numbers.
export const revalidate = 300;

const FEATURES = [
  {
    icon: Zap,
    title: "Fresh News, Every Minute",
    desc: "Breaking news and new stories update continuously — never stale information.",
  },
  {
    icon: LayoutGrid,
    title: "Coverage on Every Topic",
    desc: "Politics, business, sports, entertainment, technology, education, health and lifestyle — all in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Accuracy and Transparency",
    desc: "Every story is checked and verified before publishing, putting readers' trust above everything else.",
  },
  {
    icon: Smartphone,
    title: "A Mobile-Friendly Experience",
    desc: "Phone, tablet or desktop — a fast, seamless reading experience on every device.",
  },
  {
    icon: Globe2,
    title: "National and State-Wise News",
    desc: "The biggest stories from across the country, alongside local news from your own state.",
  },
  {
    icon: Newspaper,
    title: "Free and Open",
    desc: "No paywall — Inglobe News is available completely free to every reader.",
  },
];

export default async function WelcomePage() {
  const [settings, stats, categories] = await Promise.all([
    getSiteSettings().catch(() => ({}) as Record<string, string>),
    getSiteStats().catch(() => ({ publishedArticles: 0, categories: 0, states: 0 })),
    getNavCategories().catch(() => []),
  ]);
  const email = settings.contact_email || "contact@hindisamachar.xyz";

  const statItems = [
    { target: stats.publishedArticles, suffix: "+", label: "Published Stories" },
    { target: stats.categories, suffix: "+", label: "Categories" },
    { target: stats.states, suffix: "+", label: "States Covered" },
    { target: null, display: "24/7", label: "Live Updates" },
  ] as const;

  return (
    <div className="bg-white dark:bg-ink-950">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white dark:from-ink-900 dark:to-ink-950 px-4 py-16 sm:py-24 text-center">
        <ScrollReveal>
          <p className="inline-block px-4 py-1.5 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 text-sm font-semibold mb-6">
            The first choice for news readers
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.1}>
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl text-ink-900 dark:text-white leading-tight max-w-4xl mx-auto">
            True News, <span className="text-brand-600">On Time</span>
          </h1>
        </ScrollReveal>
        <ScrollReveal delay={0.2}>
          <p className="mt-6 text-lg text-ink-500 dark:text-ink-400 max-w-2xl mx-auto leading-relaxed">
            Politics, business, sports, entertainment, technology and lifestyle — trustworthy, up-to-the-minute news on every topic, all in one place.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.3}>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-600/20"
            >
              Start Reading <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/advertise"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 font-semibold hover:bg-ink-50 dark:hover:bg-ink-900 transition-colors"
            >
              <Megaphone className="w-4 h-4" /> Advertise With Us
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* Stats bar */}
      <section className="border-y border-ink-100 dark:border-ink-800 bg-ink-50/60 dark:bg-ink-900/40">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {statItems.map((s, i) => (
            <ScrollReveal key={s.label} delay={i * 0.08}>
              <div className="font-display font-extrabold text-3xl sm:text-4xl text-ink-900 dark:text-white">
                {s.target !== null ? (
                  <StatCounter target={s.target} suffix={s.suffix} />
                ) : (
                  s.display
                )}
              </div>
              <div className="text-sm text-ink-500 dark:text-ink-400 mt-1">{s.label}</div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16 sm:py-20">
        <ScrollReveal>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink-900 dark:text-white text-center mb-3">
            Why Inglobe News?
          </h2>
          <p className="text-ink-500 dark:text-ink-400 text-center max-w-xl mx-auto mb-12">
            A platform that brings speed, trust and broad coverage together.
          </p>
        </ScrollReveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <ScrollReveal key={title} delay={(i % 3) * 0.1} className="h-full">
              <div className="h-full rounded-2xl border border-ink-100 dark:border-ink-800 p-6 hover:border-brand-200 dark:hover:border-brand-800 hover:shadow-sm hover:-translate-y-1 transition-all">
                <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-ink-900 dark:text-white mb-1.5">{title}</h3>
                <p className="text-sm text-ink-500 dark:text-ink-400 leading-relaxed">{desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Category showcase */}
      {categories.length > 0 && (
        <section className="bg-ink-50/60 dark:bg-ink-900/40 border-y border-ink-100 dark:border-ink-800">
          <div className="max-w-5xl mx-auto px-4 py-14 text-center">
            <ScrollReveal>
              <h2 className="font-display font-bold text-2xl text-ink-900 dark:text-white mb-8">Our Categories</h2>
            </ScrollReveal>
            <div className="flex flex-wrap justify-center gap-3">
              {categories.map((c, i) => (
                <ScrollReveal key={c.slug} delay={(i % 8) * 0.04}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="px-5 py-2.5 rounded-full bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 text-sm font-medium hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                  >
                    {c.nameEn}
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="max-w-4xl mx-auto px-4 py-16 sm:py-20 text-center">
        <ScrollReveal>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink-900 dark:text-white mb-3">
            Join Us Today
          </h2>
          <p className="text-ink-500 dark:text-ink-400 mb-8 max-w-xl mx-auto">
            Start reading now for the freshest news, or get in touch with us to put your brand in front of our readers.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 transition-colors"
            >
              Go to Homepage <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 font-semibold hover:bg-ink-50 dark:hover:bg-ink-900 transition-colors"
            >
              {email}
            </a>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
