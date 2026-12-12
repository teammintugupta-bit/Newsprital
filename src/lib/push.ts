import "server-only";
import * as webpush from "web-push";
import { db } from "@/lib/db";
import { pushSubscriptions } from "@/lib/db/schema";
import { inArray } from "drizzle-orm";

const hasVapid = !!process.env.VAPID_PRIVATE_KEY && !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

if (hasVapid) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:admin@example.com",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
}

export type BreakingPushPayload = {
  title: string;
  body: string;
  url: string;
};

/**
 * Sends a breaking-news push to every stored subscription. Used after a
 * breaking article is published for the first time (see
 * src/lib/actions/articles.ts). Failures for individual subscribers never
 * throw — a dead subscription (the browser revoked permission, uninstalled,
 * etc.) is just pruned from the table, and any other per-subscriber error is
 * logged and skipped, so one bad subscription can't block the rest or fail
 * the article publish itself.
 */
export async function sendBreakingNewsPush(payload: BreakingPushPayload) {
  if (!hasVapid) {
    console.log("[push] VAPID keys not configured — skipping send:", payload.title);
    return { sent: 0, failed: 0, configured: false as const };
  }

  const subs = await db.select().from(pushSubscriptions);
  if (subs.length === 0) {
    return { sent: 0, failed: 0, configured: true as const };
  }

  const body = JSON.stringify(payload);
  let sent = 0;
  let failed = 0;
  const deadIds: number[] = [];

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          body
        );
        sent++;
      } catch (err) {
        failed++;
        const statusCode = (err as { statusCode?: number })?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          // Gone: the subscription no longer exists on the push service.
          deadIds.push(sub.id);
        } else {
          console.error("[push] send failed for subscription", sub.id, statusCode, err);
        }
      }
    })
  );

  if (deadIds.length > 0) {
    await db.delete(pushSubscriptions).where(inArray(pushSubscriptions.id, deadIds));
  }

  return { sent, failed, configured: true as const };
}
