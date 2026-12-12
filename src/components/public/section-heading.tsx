import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SectionHeading({
  title,
  href,
  accent,
}: {
  title: string;
  href?: string;
  accent?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-3">
        <span className="w-1.5 h-6 rounded-full" style={{ backgroundColor: accent ?? "#B91C1C" }} />
        <h2 className="font-display font-bold text-xl md:text-2xl text-ink-900 dark:text-white">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
          सभी देखें <ArrowLeft className="w-4 h-4 rotate-180" />
        </Link>
      )}
    </div>
  );
}
