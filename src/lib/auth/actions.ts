"use server";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { sendMail, resetPasswordEmailHtml } from "@/lib/mail";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

// Public self-registration (registerUser) has been removed on purpose —
// the site owner now grants access directly (Admin → Users & Roles →
// "Add New User", see src/lib/actions/users.ts#adminCreateUser)
// rather than letting anyone sign themselves up.

export async function verifyEmail(email: string, token: string): Promise<ActionResult> {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (!user || user.emailVerificationToken !== token) {
    return { ok: false, error: "The verification link is invalid or has expired" };
  }
  await db
    .update(users)
    .set({ emailVerifiedAt: new Date(), emailVerificationToken: null })
    .where(eq(users.id, user.id));
  return { ok: true, message: "Your email has been verified successfully" };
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
      subject: "Reset your password — Ingloble News",
      html: resetPasswordEmailHtml(user.name, link),
    });
  }
  return { ok: true, message: "If this email is registered, a reset link has been sent" };
}

export async function resetPassword(
  email: string,
  token: string,
  newPassword: string
): Promise<ActionResult> {
  if (newPassword.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters long" };
  }
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  if (
    !user ||
    user.passwordResetToken !== token ||
    !user.passwordResetExpiresAt ||
    user.passwordResetExpiresAt < new Date()
  ) {
    return { ok: false, error: "The reset link is invalid or has expired" };
  }
  const hashed = await bcrypt.hash(newPassword, 10);
  await db
    .update(users)
    .set({ password: hashed, passwordResetToken: null, passwordResetExpiresAt: null })
    .where(eq(users.id, user.id));
  return { ok: true, message: "Your password has been changed successfully" };
}
