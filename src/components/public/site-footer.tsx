"use client";
import Link from "next/link";
import Image from "next/image";
import { FacebookIcon, TwitterIcon, YoutubeIcon, LinkedinIcon } from "./social-icons";
import { VisitorCount } from "./visitor-count";

export function SiteFooter({
  categories,
  settings = {},
  adSlot,
}: {
  categories: { nameEn: string; slug: string }[];
  settings?: Record<string, string>;
  /** Passed in as a rendered element (not imported here) because AdSlot is an
   * async Server Component and this file is a client component — Server
   * Components can be passed down as children/props but not imported and
   * instantiated directly inside a "use client" file. */
  adSlot?: React.ReactNode;
}) {
  const social = [
    { key: "social_facebook", label: "Facebook", Icon: FacebookIcon },
    { key: "social_twitter", label: "Twitter", Icon: TwitterIcon },
    { key: "social_youtube", label: "YouTube", Icon: YoutubeIcon },
    { key: "social_linkedin", label: "LinkedIn", Icon: LinkedinIcon },
  ].filter((s) => settings[s.key]);

  return (
    <footer className="mt-16 bg-ink-950 text-ink-300">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <div className="flex items-center gap-2 font-brand font-bold text-2xl mb-3 tracking-tight">
            <Image src="/icons/icon-192.png" alt="" width={28} height={28} unoptimized loading="eager" className="shrink-0" />
            <span>
              <span className="text-brand-500">Ingloble</span>
              <span className="text-white"> News</span>
            </span>
          </div>
          <p className="text-sm text-ink-400 max-w-xs">
            True news, on time. Every major story from India and the world, with trustworthy journalism.
          </p>
          {social.length > 0 && (
            <div className="flex gap-3 mt-4">
              {social.map(({ key, label, Icon }) => (
                <a
                  key={key}
                  href={settings[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-2 rounded-full bg-ink-900 hover:bg-brand-600 transition-colors"
                >
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">Categories</h4>
          <ul className="space-y-2 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="hover:text-white">
                  {c.nameEn}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/careers" className="hover:text-white">Careers</Link></li>
            <li><Link href="/advertise" className="hover:text-white">Advertise</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3 text-sm">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
            <li><Link href="/corrections" className="hover:text-white">Corrections Policy</Link></li>
            <li><Link href="/trust" className="hover:text-white">Trust &amp; Standards</Link></li>
          </ul>
        </div>
      </div>
      {adSlot && <div className="max-w-7xl mx-auto px-4 pb-6">{adSlot}</div>}
      <div className="border-t border-ink-900 py-4 text-center text-xs text-ink-500 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3">
        <span>
          © {new Date().getFullYear()} Ingloble News. All rights reserved.
        </span>
        <span className="hidden sm:inline text-ink-700">•</span>
        <VisitorCount />
      </div>
    </footer>
  );
}
