import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminTopbar } from "@/components/admin/topbar";
import { OnboardingTour } from "@/components/admin/onboarding-tour";
import type { RoleSlug } from "@/lib/auth/permissions";

export const metadata = { title: { default: "Admin", template: "%s | Admin — हिंदी समाचार" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");

  const role = (session.user as { role?: RoleSlug }).role ?? "user";

  return (
    <div lang="en" className="flex min-h-screen bg-ink-50 font-admin" style={{ fontFamily: "var(--font-admin)" }}>
      <AdminSidebar role={role} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar name={session.user.name ?? "User"} email={session.user.email ?? ""} />
        <main className="flex-1 p-6 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
      <OnboardingTour role={role} name={session.user.name ?? "User"} />
    </div>
  );
}
