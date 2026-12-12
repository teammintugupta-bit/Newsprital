"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { X, HelpCircle, ArrowRight } from "lucide-react";
import type { RoleSlug } from "@/lib/auth/permissions";
import { useAdminLocale } from "@/lib/hooks/use-admin-locale";

const SEEN_FLAG = "hn_admin_onboarded_v1";

type Step = { title: string; titleEn: string; description: string; descriptionEn: string; href: string };

function stepsForRole(role: RoleSlug): Step[] {
  const steps: Step[] = [
    {
      title: "अपना पहला लेख लिखें",
      titleEn: "Write your first article",
      description: "नया लेख बनाएँ — शीर्षक, कंटेंट, श्रेणी और फ़ीचर्ड इमेज जोड़ें।",
      descriptionEn: "Create a new article — add a title, content, category and a featured image.",
      href: "/admin/articles/new",
    },
    {
      title: "अपने सभी लेख देखें",
      titleEn: "View all your articles",
      description: "ड्राफ्ट, समीक्षाधीन और प्रकाशित — सभी लेखों की स्थिति यहाँ ट्रैक करें।",
      descriptionEn: "Track the status of every article here — draft, in review, and published.",
      href: "/admin/articles",
    },
  ];

  if (["editor", "administrator", "super-administrator"].includes(role)) {
    steps.push(
      {
        title: "श्रेणियाँ व टैग प्रबंधित करें",
        titleEn: "Manage categories & tags",
        description: "नई श्रेणियाँ जोड़ें या मौजूदा को संपादित करें।",
        descriptionEn: "Add new categories or edit the existing ones.",
        href: "/admin/categories",
      },
      {
        title: "टिप्पणियाँ मॉडरेट करें",
        titleEn: "Moderate comments",
        description: "पाठकों की टिप्पणियों को स्वीकृत या अस्वीकृत करें।",
        descriptionEn: "Approve or reject readers' comments.",
        href: "/admin/comments",
      }
    );
  }

  if (["administrator", "super-administrator"].includes(role)) {
    steps.push(
      {
        title: "साइट सेटिंग्स कॉन्फ़िगर करें",
        titleEn: "Configure site settings",
        description: "साइट का नाम, संपर्क ईमेल, सोशल लिंक और अन्य सामान्य सेटिंग्स।",
        descriptionEn: "Site name, contact email, social links and other general settings.",
        href: "/admin/settings",
      },
      {
        title: "होमपेज लेआउट प्रबंधित करें",
        titleEn: "Manage homepage layout",
        description: "होमपेज पर कौन-से सेक्शन दिखें, यह यहाँ से तय करें।",
        descriptionEn: "Decide which sections appear on the homepage from here.",
        href: "/admin/homepage",
      },
      {
        title: "टीम को आमंत्रित करें",
        titleEn: "Invite your team",
        description: "नए रिपोर्टर या एडिटर खाते बनाएँ और उनकी भूमिका तय करें।",
        descriptionEn: "Create new reporter or editor accounts and set their role.",
        href: "/admin/users",
      }
    );
  }

  return steps;
}

export function OnboardingTour({ role, name }: { role: RoleSlug; name: string }) {
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [locale] = useAdminLocale();
  const isEn = locale === "en";

  useEffect(() => {
    // Whether to auto-open depends on localStorage, which only exists on
    // the client, so this necessarily runs post-mount rather than in a
    // lazy useState initializer (which would risk a hydration mismatch
    // against the server-rendered markup). One state update, once, on
    // mount — not a cascading-render pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);
    if (!window.localStorage.getItem(SEEN_FLAG)) {
      setOpen(true);
    }
  }, []);

  function close() {
    setOpen(false);
    window.localStorage.setItem(SEEN_FLAG, "1");
  }

  const steps = stepsForRole(role);

  return (
    <>
      {hydrated && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-brand-600 hover:bg-brand-700 text-white shadow-lg flex items-center justify-center"
          title={isEn ? "Reopen the getting-started guide" : "शुरुआती गाइड दोबारा देखें"}
          aria-label={isEn ? "Reopen the getting-started guide" : "शुरुआती गाइड दोबारा देखें"}
        >
          <HelpCircle className="w-6 h-6" />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="bg-brand-600 text-white px-6 py-5 flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-brand-100">
                  {isEn ? `Welcome, ${name}` : `स्वागत है, ${name}`}
                </div>
                <h2 className="text-xl font-bold mt-1">
                  {isEn ? "A quick guide to get started" : "शुरू करने के लिए एक त्वरित गाइड"}
                </h2>
              </div>
              <button onClick={close} className="p-1 rounded-full hover:bg-white/20" aria-label={isEn ? "Close" : "बंद करें"}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-5 space-y-3">
              <p className="text-sm text-ink-500 mb-2">
                {isEn
                  ? "Here are the main things you can get started with in the admin panel — in any order."
                  : "यहाँ वे मुख्य काम हैं जिनसे आप एडमिन पैनल में शुरुआत कर सकते हैं — किसी भी क्रम में।"}
              </p>
              {steps.map((s, i) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={close}
                  className="group flex items-start gap-3 p-3 rounded-xl border border-ink-100 hover:border-brand-200 hover:bg-brand-50/50 transition-colors"
                >
                  <span className="shrink-0 w-7 h-7 rounded-full bg-ink-100 group-hover:bg-brand-600 group-hover:text-white text-ink-600 flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold text-sm text-ink-900">{isEn ? s.titleEn : s.title}</span>
                    <span className="block text-xs text-ink-500 mt-0.5">{isEn ? s.descriptionEn : s.description}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-ink-300 group-hover:text-brand-600 shrink-0 mt-1" />
                </Link>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-ink-100 flex justify-between items-center">
              <span className="text-xs text-ink-400">
                {isEn
                  ? "Reopen this guide anytime from the ? button in the bottom right."
                  : "यह गाइड नीचे दाईं ओर ? बटन से कभी भी फिर से खोल सकते हैं।"}
              </span>
              <button
                onClick={close}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-ink-900 text-white hover:bg-ink-800"
              >
                {isEn ? "Got it" : "ठीक है"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
