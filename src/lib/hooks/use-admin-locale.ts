"use client";
import { useEffect, useState, useCallback } from "react";

export type AdminLocale = "hi" | "en";

const STORAGE_KEY = "hn_admin_locale";
const EVENT_NAME = "hn-admin-locale-change";

function readStored(): AdminLocale {
  if (typeof window === "undefined") return "hi";
  return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "hi";
}

/**
 * Admin-console-only UI language toggle (separate from the public site,
 * which stays Hindi). Persisted to localStorage and broadcast via a custom
 * window event so every mounted admin component (sidebar, onboarding tour,
 * settings cards, etc.) re-renders in step without a full page reload or a
 * shared React context wrapping the whole admin tree.
 */
export function useAdminLocale(): [AdminLocale, (l: AdminLocale) => void] {
  // Server-rendered markup has no localStorage to read, so this starts at
  // the fixed default and syncs to the real stored value post-mount only —
  // one one-time update, not a cascading pattern.
  const [locale, setLocaleState] = useState<AdminLocale>("hi");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocaleState(readStored());
    function onChange() {
      setLocaleState(readStored());
    }
    window.addEventListener(EVENT_NAME, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT_NAME, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const setLocale = useCallback((l: AdminLocale) => {
    window.localStorage.setItem(STORAGE_KEY, l);
    window.dispatchEvent(new Event(EVENT_NAME));
  }, []);

  return [locale, setLocale];
}

/** Small helper for components that would rather pass one object of
 * `{hi, en}` strings than branch on locale everywhere inline. */
export function t<T>(locale: AdminLocale, hi: T, en: T): T {
  return locale === "en" ? en : hi;
}
