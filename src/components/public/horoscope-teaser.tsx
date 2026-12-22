import Link from "next/link";
import { ZODIAC_SIGNS } from "@/lib/horoscope";
import { SectionHeading } from "./section-heading";

// A compact daily-habit hook on the homepage: a horizontal-scroll row of
// all 12 signs linking into the full /horoscope/[sign] reading. Kept to a
// single row (no predictions shown here) so it stays a quick visual "pick
// your sign" prompt rather than competing with the news content around it.
export function HoroscopeTeaser() {
  return (
    <div>
      <SectionHeading title="Today's Horoscope" href="/horoscope" accent="#D4A017" />
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
        {ZODIAC_SIGNS.map((s) => (
          <Link
            key={s.slug}
            href={`/horoscope/${s.slug}`}
            className="shrink-0 w-20 flex flex-col items-center gap-1.5 rounded-xl border border-ink-100 dark:border-ink-800 bg-white dark:bg-ink-900 py-3 hover:border-brand-400 hover:shadow-md transition-all"
          >
            <span className="text-2xl text-brand-600">{s.symbol}</span>
            <span className="text-xs font-medium text-ink-700 dark:text-ink-300 text-center">{s.nameEn}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
