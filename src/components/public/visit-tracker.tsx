"use client";
import { useEffect } from "react";

const SESSION_FLAG = "hn_visit_counted";

/** Fires a one-time-per-browser-session beacon so the public visitor
 * counter (footer) reflects real sessions rather than every single page
 * navigation within one visit. No cookies or personal data — just a
 * sessionStorage flag on the visitor's own browser. */
export function VisitTracker() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem(SESSION_FLAG)) return;
    window.sessionStorage.setItem(SESSION_FLAG, "1");
    try {
      navigator.sendBeacon?.("/api/track/visit");
    } catch {
      // best-effort only
    }
  }, []);

  return null;
}
