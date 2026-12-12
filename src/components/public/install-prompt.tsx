"use client";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

const DISMISSED_KEY = "install_prompt_dismissed";
const PUSH_DISMISSED_KEY = "push_prompt_dismissed";

// Chrome/Edge/Android fire this instead of showing their own mini-infobar
// once we call preventDefault() on it; we stash it and trigger it later
// from our own button so the install offer matches the site's own design.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// A small, dismissible prompt offering to install the site as an app
// (manifest.json + the service worker registered in
// service-worker-registrar.tsx are what make this possible at all).
//
// Deliberately defers to PushPrompt: if that one is also a candidate to
// show on this page view, we skip ours this time rather than stacking two
// fixed-position cards on top of each other. The visitor gets the install
// offer on a later page view instead (once push is resolved/dismissed, or
// immediately in a browser where push isn't a candidate at all).
export function InstallPrompt() {
  const [visible, setVisible] = useState(false);
  const [deferredEvent, setDeferredEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (localStorage.getItem(DISMISSED_KEY)) return;

    // Already installed / running standalone — nothing to offer.
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    const pushPromptIsCandidate =
      !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
      "Notification" in window &&
      Notification.permission === "default" &&
      !localStorage.getItem(PUSH_DISMISSED_KEY);
    if (pushPromptIsCandidate) return;

    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setDeferredEvent(e as BeforeInstallPromptEvent);
      setTimeout(() => setVisible(true), 2500);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, []);

  async function handleInstall() {
    if (!deferredEvent) return;
    try {
      await deferredEvent.prompt();
      await deferredEvent.userChoice;
    } catch {
      // Ignore — the native install UI handles its own failure states.
    } finally {
      setVisible(false);
      localStorage.setItem(DISMISSED_KEY, "1");
    }
  }

  function handleDismiss() {
    setVisible(false);
    localStorage.setItem(DISMISSED_KEY, "1");
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-4 sm:left-auto sm:w-80 z-40 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl shadow-xl p-4 flex gap-3 items-start">
      <div className="shrink-0 w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center">
        <Download className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-ink-900 dark:text-white">ऐप की तरह इंस्टॉल करें</p>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">होम स्क्रीन से सीधे खोलें, तेज़ी से पढ़ें।</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleInstall}
            className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
          >
            इंस्टॉल करें
          </button>
          <button
            onClick={handleDismiss}
            className="px-3 py-1.5 rounded-lg text-ink-500 dark:text-ink-400 text-xs font-medium hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
          >
            बाद में
          </button>
        </div>
      </div>
      <button
        onClick={handleDismiss}
        aria-label="बंद करें"
        className="shrink-0 text-ink-400 hover:text-ink-600 dark:hover:text-ink-200"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
