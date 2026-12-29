import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ink-950 via-brand-900 to-ink-950 px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 text-center mb-8">
          <Image src="/icons/icon-192.png" alt="" width={32} height={32} unoptimized />
          <span className="font-brand font-bold text-3xl tracking-tight">
            <span className="text-brand-400">Ingloble</span>
            <span className="text-white"> News</span>
          </span>
        </Link>
        <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-2xl p-8">
          <h1 className="font-display font-bold text-2xl text-ink-900 dark:text-white mb-1">{title}</h1>
          {subtitle && <p className="text-sm text-ink-500 mb-6">{subtitle}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}
