"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { X, HelpCircle, ArrowRight } from "lucide-react";
import type { RoleSlug } from "@/lib/auth/permissions";

const SEEN_FLAG = "hn_admin_onboarded_v1";

type Step = { title: string; description: string; href: string };

function stepsForRole(role: RoleSlug): Step[] {
  const steps: Step[] = [
    {
      title: "Write your first article",
      description: "Create a new article — add a title, content, category and a featured image.",
      href: "/admin/articles/new",
    },
    {
      title: "View all your articles",
      description: "Track the status of every article here — draft, in review, and published.",
      href: "/admin/articles",
    },
  ];

  if (["editor", "administrator", "super-administrator"].includes(role)) {
    steps.push(
      {
        title: "Manage categories & tags",
        description: "Add new categories or edit the existing ones.",
        href: "/admin/categories",
      },
      {
        title: "Moderate comments",
        description: "Approve or reject readers' comments.",
        href: "/admin/comments",
      }
    );
  }

  if (["administrator", "super-administrator"].includes(role)) {
    steps.push(
      {
        title: "Configure site settings",
        description: "Site name, contact email, social links and other general settings.",
        href: "/admin/settings",
      },
      {
        title: "Manage homepage layout",
        description: "Decide which sections appear on the homepage from here.",
        href: "/admin/homepage",
      },
      {
        title: "Invite your team",
        description: "Create new reporter or editor accounts and set their role.",
        href: "/admin/users",
      }
    );
  }

  return steps;
}

export function OnboardingTour({ role, name }: { role: RoleSlug; name: string }) {
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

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
          title="Reopen the getting-started guide"
          aria-label="Reopen the getting-started guide"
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
                  Welcome, {name}
                </div>
                <h2 className="text-xl font-bold mt-1">A quick guide to get started</h2>
              </div>
              <button onClick={close} className="p-1 rounded-full hover:bg-white/20" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-5 space-y-3">
              <p className="text-sm text-ink-500 mb-2">
                Here are the main things you can get started with in the admin panel — in any order.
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
                    <span className="block font-semibold text-sm text-ink-900">{s.title}</span>
                    <span className="block text-xs text-ink-500 mt-0.5">{s.description}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-ink-300 group-hover:text-brand-600 shrink-0 mt-1" />
                </Link>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-ink-100 flex justify-between items-center">
              <span className="text-xs text-ink-400">
                Reopen this guide anytime from the ? button in the bottom right.
              </span>
              <button
                onClick={close}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-ink-900 text-white hover:bg-ink-800"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
