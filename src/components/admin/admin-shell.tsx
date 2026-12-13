"use client";
import { useState } from "react";
import { AdminSidebar } from "./sidebar";
import { AdminTopbar } from "./topbar";
import type { RoleSlug } from "@/lib/auth/permissions";

export function AdminShell({
  role,
  name,
  email,
  children,
}: {
  role: RoleSlug;
  name: string;
  email: string;
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-ink-50 font-admin" style={{ fontFamily: "var(--font-admin)" }}>
      <AdminSidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar name={name} email={email} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto min-w-0">{children}</main>
      </div>
    </div>
  );
}
