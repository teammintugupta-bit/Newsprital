"use client";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { LogOut, ExternalLink } from "lucide-react";
import { AdminLocaleToggle } from "./admin-locale-toggle";

export function AdminTopbar({ name, email }: { name: string; email: string }) {
  return (
    <header className="h-16 border-b border-ink-200 bg-white flex items-center justify-between px-6 sticky top-0 z-10">
      <Link href="/" target="_blank" className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-brand-600">
        <ExternalLink className="w-4 h-4" /> View site
      </Link>
      <div className="flex items-center gap-4">
        <AdminLocaleToggle />
        <div className="text-right">
          <div className="text-sm font-medium text-ink-900">{name}</div>
          <div className="text-xs text-ink-400">{email}</div>
        </div>
        <span className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold">
          {name[0]}
        </span>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="p-2 rounded-lg hover:bg-ink-100 text-ink-500"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
