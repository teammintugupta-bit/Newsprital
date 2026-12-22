"use server";
import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/db/schema";
import { nanoid } from "nanoid";
import { z } from "zod";

const schema = z.string().email();

export async function subscribeToNewsletter(email: string) {
  const parsed = schema.safeParse(email);
  if (!parsed.success) return { ok: false, error: "Invalid email" };

  try {
    await db
      .insert(newsletterSubscribers)
      .values({ email: parsed.data.toLowerCase(), unsubscribeToken: nanoid(32) })
      .onDuplicateKeyUpdate({ set: { isActive: true } });
    return { ok: true };
  } catch {
    return { ok: false, error: "Server error" };
  }
}
