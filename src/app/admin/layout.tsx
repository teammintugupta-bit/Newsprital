import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { OnboardingTour } from "@/components/admin/onboarding-tour";
import type { RoleSlug } from "@/lib/auth/permissions";

export const metadata = { title: { default: "Admin", template: "%s | Admin — Ingloble News" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");

  const role = (session.user as { role?: RoleSlug }).role ?? "user";

  return (
    <div lang="en">
      <AdminShell role={role} name={session.user.name ?? "User"} email={session.user.email ?? ""}>
        {children}
      </AdminShell>
      <OnboardingTour role={role} name={session.user.name ?? "User"} />
    </div>
  );
}
