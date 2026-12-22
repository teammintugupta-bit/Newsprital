"use client";
import { useCallback, useEffect, useState } from "react";

// Chrome/Edge/Android fire this instead of showing their own mini-infobar
// once we call preventDefault() on it; we stash it and trigger it later
// from our own UI so the install offer matches the site's own design.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Shared PWA-install logic used by both the header's "Get App" button and
 * the floating InstallPrompt card. The browser dispatches beforeinstallprompt
 * to every listener that registered for it, so each component calling this
 * hook gets its own independent copy of the event — no cross-component
 * coordination needed beyond each one deciding whether to show itself.
 */
export function useInstallPrompt() {
  const [deferredEvent, setDeferredEvent] = useState<BeforeInstallPromptEvent | null>(null);
  // Computed once at mount (lazy initializer) rather than set from inside an
  // effect, so there's no synchronous setState-in-effect render cascade.
  const [installed, setInstalled] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(display-mode: standalone)").matches
  );

  useEffect(() => {
    // No early-return on `installed` here: the browser simply won't fire
    // beforeinstallprompt again once the app is installed, so registering
    // unconditionally is harmless and keeps this effect dependency-free.
    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setDeferredEvent(e as BeforeInstallPromptEvent);
    }
    function handleAppInstalled() {
      setInstalled(true);
      setDeferredEvent(null);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredEvent) return "unavailable" as const;
    try {
      await deferredEvent.prompt();
      const choice = await deferredEvent.userChoice;
      setDeferredEvent(null);
      return choice.outcome;
    } catch {
      return "unavailable" as const;
    }
  }, [deferredEvent]);

  return { canInstall: !!deferredEvent && !installed, installed, promptInstall };
}
