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

export const metadata: Metadata = {
  title: "हिंदी समाचार — भरोसेमंद हिंदी न्यूज़ प्लेटफ़ॉर्म",
  description:
    "राजनीति, व्यापार, खेल, मनोरंजन, तकनीक और जीवनशैली — हिंदी भाषी पाठकों के लिए सबसे ताज़ा और भरोसेमंद खबरें, एक ही जगह।",
};

// A standalone promotional/pitch page for the brand itself — distinct from
// the live news homepage (which is article-listing-first). This is meant
// to be shared on its own (social bios, partner outreach, etc.) to
// introduce हिंदी समाचार as a platform, with real, live counts rather than
// invented numbers.
export const revalidate = 300;

const FEATURES = [
  {
    icon: Zap,
    title: "हर मिनट ताज़ा खबरें",
    desc: "ब्रेकिंग न्यूज़ और नई खबरें लगातार अपडेट होती हैं — कभी पुरानी जानकारी नहीं।",
  },
  {
    icon: LayoutGrid,
    title: "हर विषय पर कवरेज",
    desc: "राजनीति, व्यापार, खेल, मनोरंजन, तकनीक, शिक्षा, स्वास्थ्य और जीवनशैली — एक ही जगह।",
  },
  {
    icon: ShieldCheck,
    title: "सटीकता और पारदर्शिता",
    desc: "हर खबर की जाँच और सत्यापन के साथ प्रकाशन, पाठकों के भरोसे को सर्वोपरि मानते हुए।",
  },
  {
    icon: Smartphone,
    title: "मोबाइल-फ्रेंडली अनुभव",
    desc: "फोन, टैबलेट या डेस्कटॉप — हर डिवाइस पर तेज़ और सहज पढ़ने का अनुभव।",
  },
  {
    icon: Globe2,
    title: "राष्ट्रीय और राज्यवार खबरें",
    desc: "देश भर की बड़ी खबरों के साथ-साथ आपके अपने राज्य की स्थानीय खबरें भी।",
  },
  {
    icon: Newspaper,
    title: "मुफ़्त और खुला",
    desc: "कोई पेवॉल नहीं — हिंदी समाचार हर पाठक के लिए पूरी तरह मुफ़्त उपलब्ध है।",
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
    { value: `${stats.publishedArticles}+`, label: "प्रकाशित खबरें" },
    { value: `${stats.categories}+`, label: "श्रेणियाँ" },
    { value: `${stats.states}+`, label: "राज्य कवर" },
    { value: "24/7", label: "लाइव अपडेट" },
  ];

  return (
    <div className="bg-white dark:bg-ink-950">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white dark:from-ink-900 dark:to-ink-950 px-4 py-16 sm:py-24 text-center">
        <p className="inline-block px-4 py-1.5 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 text-sm font-semibold mb-6">
          हिंदी भाषी पाठकों की पहली पसंद
        </p>
        <h1 className="font-display font-extrabold text-4xl sm:text-6xl text-ink-900 dark:text-white leading-tight max-w-4xl mx-auto">
          सच्ची खबर, <span className="text-brand-600">सही समय पर</span>
        </h1>
        <p className="mt-6 text-lg text-ink-500 dark:text-ink-400 max-w-2xl mx-auto leading-relaxed">
          राजनीति, व्यापार, खेल, मनोरंजन, तकनीक और जीवनशैली — हर विषय की भरोसेमंद और ताज़ा खबरें, हिंदी में, एक ही जगह।
        </p>
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-600/20"
          >
            अभी पढ़ें <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/advertise"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 font-semibold hover:bg-ink-50 dark:hover:bg-ink-900 transition-colors"
          >
            <Megaphone className="w-4 h-4" /> विज्ञापन दें
          </Link>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-ink-100 dark:border-ink-800 bg-ink-50/60 dark:bg-ink-900/40">
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {statItems.map((s) => (
            <div key={s.label}>
              <div className="font-display font-extrabold text-3xl sm:text-4xl text-ink-900 dark:text-white">{s.value}</div>
              <div className="text-sm text-ink-500 dark:text-ink-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16 sm:py-20">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink-900 dark:text-white text-center mb-3">
          हिंदी समाचार क्यों?
        </h2>
        <p className="text-ink-500 dark:text-ink-400 text-center max-w-xl mx-auto mb-12">
          एक ऐसा मंच जो गति, भरोसे और व्यापक कवरेज को एक साथ लाता है।
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-ink-100 dark:border-ink-800 p-6 hover:border-brand-200 dark:hover:border-brand-800 hover:shadow-sm transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-ink-900 dark:text-white mb-1.5">{title}</h3>
              <p className="text-sm text-ink-500 dark:text-ink-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Category showcase */}
      {categories.length > 0 && (
        <section className="bg-ink-50/60 dark:bg-ink-900/40 border-y border-ink-100 dark:border-ink-800">
          <div className="max-w-5xl mx-auto px-4 py-14 text-center">
            <h2 className="font-display font-bold text-2xl text-ink-900 dark:text-white mb-8">हमारी श्रेणियाँ</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="px-5 py-2.5 rounded-full bg-white dark:bg-ink-800 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 text-sm font-medium hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                >
                  {c.nameHi}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="max-w-4xl mx-auto px-4 py-16 sm:py-20 text-center">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink-900 dark:text-white mb-3">
          आज ही जुड़ें
        </h2>
        <p className="text-ink-500 dark:text-ink-400 mb-8 max-w-xl mx-auto">
          सबसे ताज़ा हिंदी खबरों के लिए अभी पढ़ना शुरू करें, या अपने ब्रांड को हिंदी भाषी पाठकों तक पहुँचाने के लिए हमसे संपर्क करें।
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700 transition-colors"
          >
            होमपेज पर जाएं <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 font-semibold hover:bg-ink-50 dark:hover:bg-ink-900 transition-colors"
          >
            {email}
          </a>
        </div>
      </section>
    </div>
  );
}
