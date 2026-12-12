"use server";
import { createHash } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { pushSubscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/config";

const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

function hashEndpoint(endpoint: string) {
  return createHash("sha256").update(endpoint).digest("hex");
}

export async function subscribeToPush(input: unknown): Promise<{ ok: boolean }> {
  const parsed = subscriptionSchema.safeParse(input);
  if (!parsed.success) return { ok: false };

  const { endpoint, keys } = parsed.data;
  const endpointHash = hashEndpoint(endpoint);

  // Tie the subscription to whoever's logged in, if anyone — useful later
  // for per-user targeting, but the subscription itself works for signed-out
  // visitors too (userId stays null).
  const session = await auth();
  const userId = session?.user ? Number((session.user as { id: string }).id) : null;

  const [existing] = await db
    .select({ id: pushSubscriptions.id })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.endpointHash, endpointHash))
    .limit(1);

  if (existing) {
    await db
      .update(pushSubscriptions)
      .set({ p256dh: keys.p256dh, auth: keys.auth, userId })
      .where(eq(pushSubscriptions.id, existing.id));
  } else {
    await db.insert(pushSubscriptions).values({
      endpoint,
      endpointHash,
      p256dh: keys.p256dh,
      auth: keys.auth,
      userId,
    });
  }

  return { ok: true };
}

export async function unsubscribeFromPush(endpoint: string): Promise<{ ok: boolean }> {
  if (!endpoint) return { ok: false };
  await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpointHash, hashEndpoint(endpoint)));
  return { ok: true };
}
