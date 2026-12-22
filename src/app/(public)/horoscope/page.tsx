import type { Metadata } from "next";
import Link from "next/link";
import { getAllDailyHoroscopes, formatLongDate } from "@/lib/horoscope";

export const metadata: Metadata = { title: "Today's Horoscope" };
export const revalidate = 3600; // readings only change once a day

export default function HoroscopeIndexPage() {
  const date = new Date();
  const readings = getAllDailyHoroscopes(date);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-display font-extrabold text-3xl text-ink-900 dark:text-white mb-1">Today&apos;s Horoscope</h1>
      <p className="text-ink-500 dark:text-ink-400 mb-8">{formatLongDate(date)}</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {readings.map((r) => (
          <Link
            key={r.sign.slug}
            href={`/horoscope/${r.sign.slug}`}
            className="group rounded-xl border border-ink-100 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 flex flex-col items-center text-center hover:border-brand-400 hover:shadow-lg transition-all"
          >
            <span className="text-4xl mb-2 text-brand-600 group-hover:scale-110 transition-transform">{r.sign.symbol}</span>
            <span className="font-display font-bold text-ink-900 dark:text-white">{r.sign.nameEn}</span>
            <span className="text-xs text-ink-400 mt-0.5">{r.sign.dateRange}</span>
          </Link>
        ))}
      </div>

      <p className="text-xs text-ink-400 mt-8 text-center">This horoscope is for entertainment purposes only.</p>
    </div>
  );
}
