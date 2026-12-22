import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Briefcase, Heart, HeartPulse, Wallet } from "lucide-react";
import { ZODIAC_SIGNS, getDailyHoroscope, formatLongDate } from "@/lib/horoscope";
import { WhatsappShareButton } from "@/components/public/whatsapp-share-button";
import { ShareButton } from "@/components/public/share-button";

export const revalidate = 3600;

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ sign: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ sign: string }> }): Promise<Metadata> {
  const { sign: slug } = await params;
  const sign = ZODIAC_SIGNS.find((s) => s.slug === slug);
  if (!sign) return { title: "Horoscope" };
  return { title: `${sign.nameEn} Horoscope Today` };
}

export default async function HoroscopeSignPage({ params }: { params: Promise<{ sign: string }> }) {
  const { sign: slug } = await params;
  const index = ZODIAC_SIGNS.findIndex((s) => s.slug === slug);
  if (index === -1) notFound();

  const reading = getDailyHoroscope(slug)!;
  const date = new Date();
  const prev = ZODIAC_SIGNS[(index - 1 + ZODIAC_SIGNS.length) % ZODIAC_SIGNS.length];
  const next = ZODIAC_SIGNS[(index + 1) % ZODIAC_SIGNS.length];

  const url = `${process.env.APP_URL ?? ""}/horoscope/${slug}`;
  const title = `${reading.sign.nameEn} Horoscope — ${formatLongDate(date)}`;

  const sections = [
    { icon: Briefcase, label: "Career", text: reading.career },
    { icon: Heart, label: "Love Life", text: reading.love },
    { icon: HeartPulse, label: "Health", text: reading.health },
    { icon: Wallet, label: "Money", text: reading.money },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/horoscope" className="text-sm text-brand-600 hover:underline">← All Signs</Link>

      <div className="mt-4 flex items-center gap-4">
        <span className="text-5xl text-brand-600">{reading.sign.symbol}</span>
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-ink-900 dark:text-white">
            {reading.sign.nameEn} Horoscope
          </h1>
          <p className="text-ink-500 dark:text-ink-400 text-sm">{reading.sign.dateRange} · {formatLongDate(date)}</p>
        </div>
      </div>

      <div className="mt-8 space-y-5">
        {sections.map(({ icon: Icon, label, text }) => (
          <div key={label} className="rounded-xl border border-ink-100 dark:border-ink-800 p-5">
            <div className="flex items-center gap-2 font-display font-bold text-ink-900 dark:text-white mb-2">
              <Icon className="w-5 h-5 text-brand-600" /> {label}
            </div>
            <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-4">
        <div className="rounded-xl bg-ink-50 dark:bg-ink-900 border border-ink-100 dark:border-ink-800 px-5 py-3 flex-1 min-w-[140px] text-center">
          <p className="text-xs text-ink-400">Lucky Number</p>
          <p className="font-display font-bold text-xl text-brand-600">{reading.luckyNumber}</p>
        </div>
        <div className="rounded-xl bg-ink-50 dark:bg-ink-900 border border-ink-100 dark:border-ink-800 px-5 py-3 flex-1 min-w-[140px] text-center">
          <p className="text-xs text-ink-400">Lucky Color</p>
          <p className="font-display font-bold text-xl text-brand-600">{reading.luckyColor}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-5 text-brand-600">
        <WhatsappShareButton title={title} url={url} />
        <ShareButton title={title} url={url} />
      </div>

      <p className="text-xs text-ink-400 mt-6">This horoscope is for entertainment purposes only.</p>

      <div className="mt-10 flex items-center justify-between border-t border-ink-100 dark:border-ink-800 pt-5">
        <Link href={`/horoscope/${prev.slug}`} className="flex items-center gap-1 text-sm text-ink-600 dark:text-ink-300 hover:text-brand-600">
          <ChevronLeft className="w-4 h-4" /> {prev.nameEn}
        </Link>
        <Link href={`/horoscope/${next.slug}`} className="flex items-center gap-1 text-sm text-ink-600 dark:text-ink-300 hover:text-brand-600">
          {next.nameEn} <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
