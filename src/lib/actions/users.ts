"use server";
import { db } from "@/lib/db";
import { users, roles, articles } from "@/lib/db/schema";
import { eq, inArray } from "drizzle-orm";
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

// Lets an administrator fix a login directly (wrong password set at
// creation, forgotten password, etc.) without depending on SMTP being
// configured — the "Forgot password?" email flow on the login page is the
// self-service path, but there was previously no admin-side fallback at
// all if that email never arrives.
export async function adminResetUserPassword(userId: number, newPassword: string) {
  try {
    await requireAdmin();
    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return { ok: false as const, error: "Password must be at least 8 characters" };
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await db.update(users).set({ password: hashed }).where(eq(users.id, userId));
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Not authorized or failed" };
  }
}

const CONSOLIDATE_KEEP_EMAIL = "admin@hindinews.test";
const CONSOLIDATE_RETIRE_EMAILS = [
  "superadmin@hindinews.test",
  "editor@hindinews.test",
  "reporter1@hindinews.test",
  "reporter2@hindinews.test",
];

// One-time cleanup, triggered by a button in Admin > Users rather than run
// directly against the database: this site is a single-person operation
// now, but the original demo seed created five separate staff logins with
// placeholder names (Anita Sharma, Rajesh Verma, Priya Singh, Vikram Nair,
// plus a super-admin). This renames the account actually used day to day
// (admin@hindinews.test) to "Ram Gupta", upgrades it to full
// super-administrator access, reassigns every article's author/editor
// byline from the other four accounts onto it, and deactivates those four
// so they can no longer sign in. Nothing is deleted — deactivated accounts
// and their activity history stay intact.
export async function consolidateAdminIdentity() {
  try {
    const session = await auth();
    const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
    if (role !== "super-administrator") {
      return { ok: false as const, error: "Only a super-administrator can run this" };
    }

    const [keepUser] = await db.select().from(users).where(eq(users.email, CONSOLIDATE_KEEP_EMAIL)).limit(1);
    if (!keepUser) {
      return { ok: false as const, error: `No account found for ${CONSOLIDATE_KEEP_EMAIL}` };
    }

    const [superAdminRole] = await db.select().from(roles).where(eq(roles.slug, "super-administrator")).limit(1);
    if (!superAdminRole) {
      return { ok: false as const, error: "Super-administrator role not found" };
    }

    const retireUsers = await db.select().from(users).where(inArray(users.email, CONSOLIDATE_RETIRE_EMAILS));
    const retireIds = retireUsers.map((u) => u.id);

    await db.update(users).set({ name: "Ram Gupta", roleId: superAdminRole.id }).where(eq(users.id, keepUser.id));

    if (retireIds.length > 0) {
      await db.update(articles).set({ authorId: keepUser.id }).where(inArray(articles.authorId, retireIds));
      await db.update(articles).set({ editorId: keepUser.id }).where(inArray(articles.editorId, retireIds));
      await db.update(users).set({ isActive: false }).where(inArray(users.id, retireIds));
    }

    revalidatePath("/admin/users");
    revalidatePath("/admin/articles");
    revalidatePath("/");
    return { ok: true as const, retiredCount: retireIds.length };
  } catch (e) {
    console.error(e);
    return { ok: false as const, error: "Failed to consolidate admin identity" };
  }
}
