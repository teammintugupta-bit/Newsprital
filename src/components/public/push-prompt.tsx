"use client";
import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { subscribeToPush } from "@/lib/actions/push";

const DISMISSED_KEY = "push_prompt_dismissed";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// A small, dismissible prompt offering breaking-news browser notifications.
// Stays out of the way: only shown when push is actually supported, VAPID
// keys are configured, the visitor hasn't already answered the permission
// request, and they haven't dismissed this prompt before.
export function PushPrompt() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidKey) return;
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
    if (Notification.permission !== "default") return;
    if (localStorage.getItem(DISMISSED_KEY)) return;

    // Small delay so this doesn't compete with the page's first paint.
    const timer = setTimeout(() => setVisible(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  async function handleEnable() {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return;

      const registration = await navigator.serviceWorker.register("/sw.js");
      const readyRegistration = await navigator.serviceWorker.ready.catch(() => registration);
      const subscription = await readyRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
      });
      await subscribeToPush(subscription.toJSON());
    } catch (err) {
      console.error("[push] subscription failed:", err);
    } finally {
      setBusy(false);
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
        <Bell className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-ink-900 dark:text-white">ब्रेकिंग न्यूज़ की सूचनाएं पाएं</p>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">बड़ी खबरें आते ही आपको तुरंत सूचना मिलेगी।</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleEnable}
            disabled={busy}
            className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors disabled:opacity-60"
          >
            {busy ? "..." : "चालू करें"}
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
