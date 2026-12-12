"use client";
import { useEffect } from "react";

/**
 * Registers /sw.js unconditionally on every page load, site-wide.
 *
 * Previously the service worker only got registered from inside the push-
 * notification opt-in flow (push-prompt.tsx), which meant a visitor who
 * never clicked "enable notifications" had no SW at all — and without an
 * active SW + manifest, the site never qualifies as installable (no
 * "Add to Home Screen" / install icon in the browser).
 *
 * navigator.serviceWorker.register() is idempotent: calling it again here
 * for a visitor who *did* enable push just resolves to the same existing
 * registration, so this is safe to run alongside push-prompt.tsx without
 * any coordination between the two.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Installability just won't kick in for this visitor; nothing else
      // on the site depends on the SW being present.
    });
  }, []);

  return null;
}
