import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "brand",
  href,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: "brand" | "green" | "blue" | "gold";
  // When given, the whole card is a real button into the page that manages
  // this number (e.g. the subscriber count -> the subscriber list) — a count
  // alone leaves no way to actually get to the underlying data.
  href?: string;
}) {
  const accentMap = {
    brand: "bg-brand-50 text-brand-600",
    green: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    gold: "bg-amber-50 text-amber-600",
  };
  const content = (
    <>
      <div className={cn("w-11 h-11 rounded-lg flex items-center justify-center shrink-0", accentMap[accent])}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-ink-900">{value}</div>
        <div className="text-xs text-ink-500">{label}</div>
      </div>
    </>
  );
  if (href) {
    return (
      <Link
        href={href}
        className="bg-white rounded-xl border border-ink-100 p-5 flex items-center gap-4 transition hover:border-brand-200 hover:shadow-sm"
      >
        {content}
      </Link>
    );
  }
  return <div className="bg-white rounded-xl border border-ink-100 p-5 flex items-center gap-4">{content}</div>;
}
