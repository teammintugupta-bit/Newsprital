"use server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth/config";
import type { RoleSlug } from "@/lib/auth/permissions";

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: RoleSlug } | undefined)?.role;
  if (!role || !["administrator", "super-administrator"].includes(role)) {
    throw new Error("UNAUTHORIZED");
  }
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
