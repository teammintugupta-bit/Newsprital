"use server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!role || !["administrator", "super-administrator"].includes(role)) {
    throw new Error("UNAUTHORIZED");
  }
}

const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  roleId: z.number().int().positive(),
});

// Replaces the old public self-registration flow: now only an
// administrator (or super-administrator) can create a login, directly
// setting the person's email and password rather than letting anyone
// sign themselves up. The account is created already active and
// email-verified, since the admin is vouching for it personally.
export async function adminCreateUser(input: unknown) {
  try {
    await requireAdmin();
  } catch {
    return { ok: false as const, error: "Not authorized" };
  }

  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { name, email, password, roleId } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const [existing] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
  if (existing) {
    return { ok: false as const, error: "An account with this email already exists" };
  }

  const hashed = await bcrypt.hash(password, 10);
  await db.insert(users).values({
    name,
    email: normalizedEmail,
    password: hashed,
    roleId,
    isActive: true,
    emailVerifiedAt: new Date(),
  });

  revalidatePath("/admin/users");
  return { ok: true as const };
}

export async function changeUserRole(userId: number, roleId: number) {
  try {
    await requireAdmin();
    await db.update(users).set({ roleId }).where(eq(users.id, userId));
    revalidatePath("/admin/users");
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Not authorized or failed" };
  }
}

export async function toggleUserActive(userId: number, isActive: boolean) {
  try {
    await requireAdmin();
    await db.update(users).set({ isActive }).where(eq(users.id, userId));
    revalidatePath("/admin/users");
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Not authorized or failed" };
  }
}
