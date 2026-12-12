"use server";

import { db } from "@/lib/db";
import { users, roles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { z } from "zod";
import { sendMail, verificationEmailHtml, resetPasswordEmailHtml } from "@/lib/mail";

const registerSchema = z.object({
  name: z.string().min(2, "नाम कम से कम 2 अक्षर का होना चाहिए"),
  email: z.string().email("मान्य ईमेल दर्ज करें"),
  password: z.string().min(8, "पासवर्ड कम से कम 8 अक्षर का होना चाहिए"),
});

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

export async function registerUser(input: unknown): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "अमान्य इनपुट" };
  }
  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase().trim();

  const [existing] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
  if (existing) {
    return { ok: false, error: "इस ईमेल से पहले से एक खाता मौजूद है" };
  }

  const [userRole] = await db.select().from(roles).where(eq(roles.slug, "user")).limit(1);
  const hashed = await bcrypt.hash(password, 10);
  const token = nanoid(48);

  await db.insert(users).values({
    name,
    email: normalizedEmail,
    password: hashed,
    roleId: userRole?.id ?? 2,
    emailVerificationToken: token,
  });

  const link = `${process.env.APP_URL}/verify-email?token=${token}&email=${encodeURIComponent(normalizedEmail)}`;
  await sendMail({
    to: normalizedEmail,
    subject: "अपना ईमेल सत्यापित करें — हिंदी समाचार",
    html: verificationEmailHtml(name, link),
  });

  return { ok: true, message: "पंजीकरण सफल! कृपया अपना ईमेल जांचें।" };
}

export async function verifyEmail(email: string, token: string): Promise<ActionResult> {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (!user || user.emailVerificationToken !== token) {
    return { ok: false, error: "सत्यापन लिंक अमान्य या समाप्त हो चुका है" };
  }
  await db
    .update(users)
    .set({ emailVerifiedAt: new Date(), emailVerificationToken: null })
    .where(eq(users.id, user.id));
  return { ok: true, message: "ईमेल सफलतापूर्वक सत्यापित हो गया" };
}

export async function requestPasswordReset(email: string): Promise<ActionResult> {
  const normalizedEmail = email.toLowerCase().trim();
  const [user] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
  // Always return success (don't leak which emails exist)
  if (user) {
    const token = nanoid(48);
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await db
      .update(users)
      .set({ passwordResetToken: token, passwordResetExpiresAt: expires })
      .where(eq(users.id, user.id));

    const link = `${process.env.APP_URL}/reset-password?token=${token}&email=${encodeURIComponent(normalizedEmail)}`;
    await sendMail({
      to: normalizedEmail,
      subject: "पासवर्ड रीसेट करें — हिंदी समाचार",
      html: resetPasswordEmailHtml(user.name, link),
    });
  }
  return { ok: true, message: "यदि यह ईमेल पंजीकृत है, तो रीसेट लिंक भेज दिया गया है" };
}

export async function resetPassword(
  email: string,
  token: string,
  newPassword: string
): Promise<ActionResult> {
  if (newPassword.length < 8) {
    return { ok: false, error: "पासवर्ड कम से कम 8 अक्षर का होना चाहिए" };
  }
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (
    !user ||
    user.passwordResetToken !== token ||
    !user.passwordResetExpiresAt ||
    user.passwordResetExpiresAt < new Date()
  ) {
    return { ok: false, error: "रीसेट लिंक अमान्य या समाप्त हो चुका है" };
  }
  const hashed = await bcrypt.hash(newPassword, 10);
  await db
    .update(users)
    .set({ password: hashed, passwordResetToken: null, passwordResetExpiresAt: null })
    .where(eq(users.id, user.id));
  return { ok: true, message: "पासवर्ड सफलतापूर्वक बदल दिया गया" };
}
