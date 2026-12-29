"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getStoredConsent, updateConsent } from "@/lib/consent";

/** Cookie/ad-consent banner — Google has been requiring publishers to
 * collect and signal consent for ad/analytics storage (via Consent Mode
 * v2, see the default-consent bootstrap script in layout.tsx) well beyond
 * just EEA/UK traffic now, and AdSense review looks for this. Shows once
 * per browser until the reader picks either option. */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // React state has to start as false to match the server-rendered HTML
    // (no access to localStorage during SSR) — same pattern as ThemeProvider.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (getStoredConsent() === null) setVisible(true);
  }, []);

  if (!visible) return null;

  const choose = (choice: "granted" | "denied") => {
    updateConsent(choice);
    setVisible(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4">
      <div className="max-w-3xl mx-auto rounded-2xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 shadow-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <p className="text-sm text-ink-600 dark:text-ink-300 flex-1">
          We use cookies to run this site and to personalize content and ads. See our{" "}
          <Link href="/privacy" className="text-brand-600 hover:underline font-medium">Privacy Policy</Link> for details.
        </p>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => choose("denied")}
            className="px-4 py-2 rounded-full text-sm font-semibold text-ink-600 dark:text-ink-300 border border-ink-200 dark:border-ink-700 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
          >
            Essential only
          </button>
          <button
            onClick={() => choose("granted")}
            className="px-4 py-2 rounded-full text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white transition-colors"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
