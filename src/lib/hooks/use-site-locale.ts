"use client";
import { useEffect, useState, useCallback } from "react";

export type SiteLocale = "hi" | "en";

const STORAGE_KEY = "hn_site_locale";
const EVENT_NAME = "hn-site-locale-change";

function readStored(): SiteLocale {
  if (typeof window === "undefined") return "hi";
  return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "hi";
}

/**
 * Reader-facing language preference for the public site (separate from the
 * admin-only toggle). Persisted to localStorage and broadcast via a custom
 * window event so the header, footer and article page all stay in sync
 * without a shared React context or a full page reload.
 */
export function useSiteLocale(): [SiteLocale, (l: SiteLocale) => void] {
  const [locale, setLocaleState] = useState<SiteLocale>("hi");

  useEffect(() => {
    // localStorage only exists client-side, so this is necessarily a
    // post-mount sync, not a lazy useState initializer — one one-time
    // update, not a cascading pattern.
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

  const setLocale = useCallback((l: SiteLocale) => {
    window.localStorage.setItem(STORAGE_KEY, l);
    window.dispatchEvent(new Event(EVENT_NAME));
  }, []);

  return [locale, setLocale];
}
