import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "brand",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: "brand" | "green" | "blue" | "gold";
}) {
  const accentMap = {
    brand: "bg-brand-50 text-brand-600",
    green: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    gold: "bg-amber-50 text-amber-600",
  };
  return (
    <div className="bg-white rounded-xl border border-ink-100 p-5 flex items-center gap-4">
      <div className={cn("w-11 h-11 rounded-lg flex items-center justify-center shrink-0", accentMap[accent])}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-ink-900">{value}</div>
        <div className="text-xs text-ink-500">{label}</div>
      </div>
    </div>
  );
}
