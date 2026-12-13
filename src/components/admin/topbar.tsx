"use client";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { LogOut, ExternalLink, Menu } from "lucide-react";
import { AdminLocaleToggle } from "./admin-locale-toggle";

export function AdminTopbar({
  name,
  email,
  onMenuClick,
}: {
  name: string;
  email: string;
  onMenuClick: () => void;
}) {
  return (
    <header className="h-16 border-b border-ink-200 bg-white flex items-center justify-between px-3 sm:px-6 sticky top-0 z-10">
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-ink-100 text-ink-600 shrink-0"
          aria-label="मेन्यू खोलें"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link href="/" target="_blank" className="hidden sm:flex items-center gap-1.5 text-sm text-ink-500 hover:text-brand-600 shrink-0">
          <ExternalLink className="w-4 h-4" /> View site
        </Link>
      </div>
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <AdminLocaleToggle />
        <div className="text-right hidden sm:block">
          <div className="text-sm font-medium text-ink-900">{name}</div>
          <div className="text-xs text-ink-400">{email}</div>
        </div>
        <span className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold shrink-0">
          {name[0]}
        </span>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="p-2 rounded-lg hover:bg-ink-100 text-ink-500 shrink-0"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
