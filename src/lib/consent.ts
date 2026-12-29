"use client";

/** Local storage key recording the reader's choice, so the banner only
 * shows once per browser. Exported so the banner component and anything
 * else that needs to know the current choice read/write the same key. */
export const CONSENT_STORAGE_KEY = "ad_consent";

export type ConsentChoice = "granted" | "denied";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function getStoredConsent(): ConsentChoice | null {
  try {
    const v = localStorage.getItem(CONSENT_STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

/** Pushes a Google Consent Mode v2 update for ad- and analytics-related
 * storage, and remembers the choice so the banner doesn't ask again. Safe
 * to call even before GTM/gtag has loaded — gtag queues commands onto
 * `dataLayer` and GTM processes them once it initializes, which is exactly
 * how Consent Mode is meant to work (see the "default" push in layout.tsx,
 * which runs before GTM/GA load at all). */
export function updateConsent(choice: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Storage can be unavailable (private browsing, blocked cookies) —
    // the consent update below still fires either way, it just won't be
    // remembered for next visit.
  }
  window.gtag?.("consent", "update", {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  });
}
